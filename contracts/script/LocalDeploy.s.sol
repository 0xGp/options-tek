// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {MockUSDC} from "../src/MockUSDC.sol";
import {OracleRelay} from "../src/OracleRelay.sol";
import {PerpEngine} from "../src/PerpEngine.sol";

/// @notice Local Anvil (31337) or any EVM — not Hyperliquid HyperCore.
/// Run: forge script script/LocalDeploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast
contract LocalDeploy is Script {
    function run() external {
        uint256 pk = vm.envOr(
            "PRIVATE_KEY",
            uint256(0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80)
        );
        address trader = vm.addr(pk);

        vm.startBroadcast(pk);

        MockUSDC usdc = new MockUSDC();
        OracleRelay oracle = new OracleRelay();
        PerpEngine engine = new PerpEngine(usdc, oracle);

        // Seed marks: HYPE + majors (1e6 = $1)
        oracle.pushPrice("HYPE", 63_000_000); // $63
        oracle.pushPrice("BTC", 95_000_000_000); // $95_000
        oracle.pushPrice("ETH", 3_500_000_000); // $3_500
        oracle.pushPrice("SOL", 180_000_000); // $180

        usdc.mint(trader, 1_000_000e6);

        vm.stopBroadcast();

        console2.log("MockUSDC", address(usdc));
        console2.log("OracleRelay", address(oracle));
        console2.log("PerpEngine", address(engine));
        console2.log("trader", trader);
    }
}
