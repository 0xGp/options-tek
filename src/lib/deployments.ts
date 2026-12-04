import { ELYSIUM_MAINNET, ELYSIUM_TESTNET } from "@/lib/elysium";

/** Desk modes shown in UI: Paper sim + Elysium mainnet. */
export type TradeMode = "paper" | "elysium";

export type PerpDeployment = {
  chainId: number;
  name: string;
  rpc: string;
  MockUSDC: `0x${string}`;
  OracleRelay: `0x${string}`;
  PerpEngine: `0x${string}`;
};

/** Local Anvil (Foundry) — local contract testing only. */
export const ANVIL_DEPLOYMENT: PerpDeployment = {
  chainId: 31337,
  name: "Anvil local testnet",
  rpc: process.env.NEXT_PUBLIC_ANVIL_RPC ?? "http://127.0.0.1:8545",
  MockUSDC: (process.env.NEXT_PUBLIC_ANVIL_USDC as `0x${string}`) ??
    "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  OracleRelay: (process.env.NEXT_PUBLIC_ANVIL_ORACLE as `0x${string}`) ??
    "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  PerpEngine: (process.env.NEXT_PUBLIC_ANVIL_ENGINE as `0x${string}`) ??
    "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
};

/** Elysium Orbit testnet (99801). */
export const ELYSIUM_TESTNET_DEPLOYMENT: PerpDeployment = {
  chainId: ELYSIUM_TESTNET.id,
  name: ELYSIUM_TESTNET.name,
  rpc:
    process.env.NEXT_PUBLIC_ELYSIUM_TESTNET_RPC ??
    ELYSIUM_TESTNET.rpcUrls.default.http[0],
  MockUSDC: (process.env.NEXT_PUBLIC_ELYSIUM_TESTNET_USDC as `0x${string}`) ??
    "0x0000000000000000000000000000000000000000",
  OracleRelay:
    (process.env.NEXT_PUBLIC_ELYSIUM_TESTNET_ORACLE as `0x${string}`) ??
    "0x0000000000000000000000000000000000000000",
  PerpEngine:
    (process.env.NEXT_PUBLIC_ELYSIUM_TESTNET_ENGINE as `0x${string}`) ??
    "0x0000000000000000000000000000000000000000",
};

/** Elysium mainnet (99901) — production Orbit L2. */
export const ELYSIUM_MAINNET_DEPLOYMENT: PerpDeployment = {
  chainId: ELYSIUM_MAINNET.id,
  name: ELYSIUM_MAINNET.name,
  rpc:
    process.env.NEXT_PUBLIC_ELYSIUM_RPC ??
    ELYSIUM_MAINNET.rpcUrls.default.http[0],
  MockUSDC: (process.env.NEXT_PUBLIC_ELYSIUM_USDC as `0x${string}`) ??
    "0x0000000000000000000000000000000000000000",
  OracleRelay: (process.env.NEXT_PUBLIC_ELYSIUM_ORACLE as `0x${string}`) ??
    "0x0000000000000000000000000000000000000000",
  PerpEngine: (process.env.NEXT_PUBLIC_ELYSIUM_ENGINE as `0x${string}`) ??
    "0x0000000000000000000000000000000000000000",
};

/** @deprecated use ELYSIUM_MAINNET_DEPLOYMENT / activeChainDeployment */
export const ELYSIUM_DEPLOYMENT = ELYSIUM_MAINNET_DEPLOYMENT;

export function activeChainDeployment(): PerpDeployment {
  const prefer = process.env.NEXT_PUBLIC_CHAIN_TARGET ?? "elysium";
  switch (prefer) {
    case "anvil":
      return ANVIL_DEPLOYMENT;
    case "elysium-testnet":
      return ELYSIUM_TESTNET_DEPLOYMENT;
    case "elysium":
    default:
      return ELYSIUM_MAINNET_DEPLOYMENT;
  }
}

/** Alias kept for older API routes. */
export function activeTestnetDeployment(): PerpDeployment {
  return activeChainDeployment();
}

export function isDeploymentReady(d: PerpDeployment): boolean {
  return (
    d.PerpEngine !== "0x0000000000000000000000000000000000000000" &&
    d.OracleRelay !== "0x0000000000000000000000000000000000000000" &&
    d.MockUSDC !== "0x0000000000000000000000000000000000000000"
  );
}
