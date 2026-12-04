// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {MockUSDC} from "./MockUSDC.sol";
import {OracleRelay} from "./OracleRelay.sol";

/// @notice Minimal long/short perp with a hard floor (max loss = margin).
/// @dev Testnet scaffold for Elysium — not Hyperliquid HyperCore, not production-ready.
contract PerpEngine {
    MockUSDC public immutable collateral;
    OracleRelay public immutable oracle;
    address public owner;

    enum Side {
        Long,
        Short
    }

    struct Position {
        bool open;
        Side side;
        string symbol;
        uint256 sizee6; // notional USD * 1e6
        uint256 margine6; // locked collateral * 1e6 units of tUSDC (6 decimals)
        uint256 entryPricee6;
        uint256 openedAt;
    }

    uint256 public nextId = 1;
    mapping(uint256 => Position) public positions;
    mapping(uint256 => address) public positionOwner;

    event Opened(
        uint256 indexed id,
        address indexed trader,
        string symbol,
        Side side,
        uint256 sizee6,
        uint256 margine6,
        uint256 entryPricee6
    );
    event Closed(uint256 indexed id, address indexed trader, int256 pnle6, uint256 payout);

    modifier onlyOwner() {
        require(msg.sender == owner, "OWNER");
        _;
    }

    constructor(MockUSDC collateral_, OracleRelay oracle_) {
        collateral = collateral_;
        oracle = oracle_;
        owner = msg.sender;
    }

    /// @param sizee6 notional in USD e6 (e.g. $1000 = 1_000_000_000)
    /// @param margine6 max loss / floor in tUSDC base units
    function open(
        string calldata symbol,
        Side side,
        uint256 sizee6,
        uint256 margine6
    ) external returns (uint256 id) {
        require(sizee6 > 0 && margine6 > 0, "INPUT");
        (uint256 px, , bool stale) = oracle.getPrice(symbol);
        require(!stale, "STALE");

        require(collateral.transferFrom(msg.sender, address(this), margine6), "MARGIN");

        id = nextId++;
        positions[id] = Position({
            open: true,
            side: side,
            symbol: symbol,
            sizee6: sizee6,
            margine6: margine6,
            entryPricee6: px,
            openedAt: block.timestamp
        });
        positionOwner[id] = msg.sender;
        emit Opened(id, msg.sender, symbol, side, sizee6, margine6, px);
    }

    function close(uint256 id) external returns (int256 pnle6, uint256 payout) {
        Position storage p = positions[id];
        require(p.open, "CLOSED");
        require(positionOwner[id] == msg.sender, "OWNER");

        (uint256 px, , bool stale) = oracle.getPrice(p.symbol);
        require(!stale, "STALE");

        // PnL ≈ size * (mark - entry) / entry for long; inverse for short.
        if (p.side == Side.Long) {
            pnle6 = (int256(p.sizee6) * (int256(px) - int256(p.entryPricee6))) / int256(p.entryPricee6);
        } else {
            pnle6 = (int256(p.sizee6) * (int256(p.entryPricee6) - int256(px))) / int256(p.entryPricee6);
        }

        // Floor: loss cannot exceed margin.
        int256 minPnl = -int256(p.margine6);
        if (pnle6 < minPnl) pnle6 = minPnl;

        payout = uint256(int256(p.margine6) + pnle6);
        p.open = false;

        if (payout > 0) {
            require(collateral.transfer(msg.sender, payout), "PAY");
        }
        emit Closed(id, msg.sender, pnle6, payout);
    }
}
