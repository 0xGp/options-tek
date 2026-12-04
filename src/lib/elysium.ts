/** Elysium (Kinetiq) — Orbit L2 settling to HyperEVM. Gas = HYPE. */
export const ELYSIUM_TESTNET = {
  id: 99801,
  name: "Elysium Testnet",
  nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://testnet-rpc.elysium.kinetiq.xyz"] },
  },
  blockExplorers: {
    default: {
      name: "Elysium Explorer",
      url: "https://elysiumkinetiq.com/testnet-explorer",
    },
  },
} as const;

export const ELYSIUM_MAINNET = {
  id: 99901,
  name: "Elysium",
  nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.elysium.kinetiq.xyz"] },
  },
} as const;

/**
 * Hyperliquid perps are HyperCore-native — not Solidity to redeploy.
 * Use HL for market list / marks; settle locally on Elysium with /contracts.
 */
export const HYPERLIQUID_INFO = "https://api.hyperliquid.xyz/info";
