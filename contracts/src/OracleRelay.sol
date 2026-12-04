// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Keeper pushes Hyperliquid mark prices on-chain (Elysium testnet).
/// @dev Same pattern Rooq documents: HL oracle → relay → contracts. Not a portable HL precompile.
contract OracleRelay {
    address public owner;
    uint256 public maxStale = 1 hours;

    struct Price {
        uint256 pricee6; // USD * 1e6
        uint256 updatedAt;
    }

    mapping(bytes32 => Price) public prices; // keccak256(symbol)

    event PriceUpdated(bytes32 indexed market, uint256 pricee6, uint256 updatedAt);
    event OwnerChanged(address indexed owner);

    modifier onlyOwner() {
        require(msg.sender == owner, "OWNER");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setOwner(address next) external onlyOwner {
        owner = next;
        emit OwnerChanged(next);
    }

    function setMaxStale(uint256 seconds_) external onlyOwner {
        maxStale = seconds_;
    }

    function marketKey(string calldata symbol) public pure returns (bytes32) {
        return keccak256(bytes(symbol));
    }

    function pushPrice(string calldata symbol, uint256 pricee6) external onlyOwner {
        require(pricee6 > 0, "PRICE");
        bytes32 key = marketKey(symbol);
        prices[key] = Price({pricee6: pricee6, updatedAt: block.timestamp});
        emit PriceUpdated(key, pricee6, block.timestamp);
    }

    function pushPrices(string[] calldata symbols, uint256[] calldata pricee6s) external onlyOwner {
        require(symbols.length == pricee6s.length, "LEN");
        for (uint256 i = 0; i < symbols.length; i++) {
            require(pricee6s[i] > 0, "PRICE");
            bytes32 key = marketKey(symbols[i]);
            prices[key] = Price({pricee6: pricee6s[i], updatedAt: block.timestamp});
            emit PriceUpdated(key, pricee6s[i], block.timestamp);
        }
    }

    function getPrice(string calldata symbol) external view returns (uint256 pricee6, uint256 updatedAt, bool stale) {
        Price memory p = prices[marketKey(symbol)];
        require(p.updatedAt != 0, "NO_PRICE");
        stale = block.timestamp > p.updatedAt + maxStale;
        return (p.pricee6, p.updatedAt, stale);
    }
}
