// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/*
  Deploy on Elysium testnet after installing Foundry + forge-std:

    cd contracts
    forge install foundry-rs/forge-std --no-commit
    forge build
    forge create src/MockUSDC.sol:MockUSDC --rpc-url https://testnet-rpc.elysium.kinetiq.xyz --private-key $PK
    forge create src/OracleRelay.sol:OracleRelay --rpc-url https://testnet-rpc.elysium.kinetiq.xyz --private-key $PK
    forge create src/PerpEngine.sol:PerpEngine --constructor-args $USDC $ORACLE --rpc-url https://testnet-rpc.elysium.kinetiq.xyz --private-key $PK

  Chain ID 99801. Gas token HYPE (faucet / bridge from HyperEVM testnet).
*/
