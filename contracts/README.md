# xperp perps — markets + local EVM settlement

## Where do tokens come from?

The terminal does **not** invent markets. `/api/perps/markets` merges free public APIs:

| Source | What you get | Includes HYPE? |
| --- | --- | --- |
| **Hyperliquid** `POST /info` `metaAndAssetCtxs` | Perp universe + mark / oracle / funding / OI | **Yes** — symbol `HYPE` |
| **Binance** USDT-M `exchangeInfo` + `premiumIndex` | 500+ listed perps + mark + funding | Yes (`HYPEUSDT`) |
| **CoinGecko** `/coins/markets` | Top ~100 spots by mcap (fills gaps) | Yes (`hype` / Hyperliquid) |

Search “HYPE” in the terminal — it is on Hyperliquid already (mark ~$63). Prefer HL rows when the same id exists on multiple sources; Binance pairs drive the candle tape.

## Why not “Hyperliquid / HYPE HFT contracts”?

Hyperliquid perps run in **HyperCore** (native matching + margin), **not** as ordinary Solidity you can fork onto Anvil / Elysium.

| Stack | Portable to local EVM? |
| --- | --- |
| HyperCore perps / HL HFT matching | **No** |
| HyperEVM Solidity apps | Different chain; still not the perp engine |
| Open EVM perps (GMX, Rumor Blueprint, our scaffold) | **Yes** — redeploy with Foundry |

Useful open-source EVM perps (reference, heavy):

- [gmx-io/gmx-synthetics](https://github.com/gmx-io/gmx-synthetics) — production GMX v2 (large)
- [Rumor-terminal/perps-contracts](https://github.com/Rumor-terminal/perps-contracts) — MIT, Anvil `deploy:local`
- This repo: lean `PerpEngine` for long/short + floor (fast local testing)

## Local chain (Anvil) — test long/short on-chain

```bash
# terminal 1
anvil --chain-id 31337

# terminal 2
cd contracts
forge install foundry-rs/forge-std --no-commit
forge script script/LocalDeploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast -vv
```

Default Anvil key #0 is used if `PRIVATE_KEY` is unset. Script mints 1M tUSDC and sets oracle prices for **HYPE / BTC / ETH / SOL**.

Then open/close via `cast`:

```bash
# approve + open long HYPE, $1000 notional, $100 margin (e6)
USDC=<addr> ENGINE=<addr>
cast send $USDC "approve(address,uint256)" $ENGINE 100000000000 --rpc-url http://127.0.0.1:8545 --private-key $PK
cast send $ENGINE "open(string,uint8,uint256,uint256)" HYPE 0 1000000000 100000000 --rpc-url http://127.0.0.1:8545 --private-key $PK
```

## Elysium testnet

| | |
| --- | --- |
| Chain ID | `99801` |
| RPC | `https://testnet-rpc.elysium.kinetiq.xyz` |
| Gas | HYPE |
| Same contracts | `forge create` / `LocalDeploy` against that RPC |

Keep prices fresh with a keeper that writes HL/Binance marks into `OracleRelay.setPrice`.
