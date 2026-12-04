import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import {
  activeChainDeployment,
  isDeploymentReady,
  type PerpDeployment,
} from "@/lib/deployments";
import { mockUsdcAbi, oracleRelayAbi, perpEngineAbi } from "@/lib/perpAbi";

const RELAYER_KEY =
  (process.env.ELYSIUM_RELAYER_KEY as `0x${string}` | undefined) ??
  (process.env.ANVIL_PRIVATE_KEY as `0x${string}` | undefined) ??
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

export type ChainOpenArgs = {
  symbol: string;
  side: "long" | "short";
  entry: number;
  margin: number;
  leverage: number;
};

export type ChainOpenResult = {
  ok: boolean;
  simOnly: boolean;
  txHash?: `0x${string}`;
  blockNumber?: number;
  trader?: `0x${string}`;
  error?: string;
  deployment: PerpDeployment;
  gasHint: string;
};

export type ChainStatus = {
  online: boolean;
  ready: boolean;
  chainId?: number;
  block?: number;
  deployment: PerpDeployment;
  error?: string;
  mode: "live";
  network: "elysium-mainnet" | "elysium-testnet" | "anvil" | "unknown";
};

function networkLabel(dep: PerpDeployment): ChainStatus["network"] {
  if (dep.chainId === 99901) return "elysium-mainnet";
  if (dep.chainId === 99801) return "elysium-testnet";
  if (dep.chainId === 31337) return "anvil";
  return "unknown";
}

export async function getPerpChainStatus(): Promise<ChainStatus> {
  const dep = activeChainDeployment();
  if (!isDeploymentReady(dep)) {
    return {
      online: false,
      ready: false,
      deployment: dep,
      error: "Missing PerpEngine / Oracle / USDC addresses",
      mode: "live",
      network: networkLabel(dep),
    };
  }

  try {
    const client = createPublicClient({ transport: http(dep.rpc) });
    const chainId = await client.getChainId();
    const block = await client.getBlockNumber();
    return {
      online: true,
      ready: true,
      chainId,
      block: Number(block),
      deployment: dep,
      mode: "live",
      network: networkLabel(dep),
    };
  } catch (e) {
    return {
      online: false,
      ready: true,
      deployment: dep,
      error: e instanceof Error ? e.message : "rpc down",
      mode: "live",
      network: networkLabel(dep),
    };
  }
}

/**
 * Push mark → mint/approve USDC → open on PerpEngine.
 * Same desk math (margin × leverage) as paper; venue is on-chain when ready.
 */
export async function openPerpOnChain(
  body: ChainOpenArgs,
): Promise<ChainOpenResult> {
  const dep = activeChainDeployment();
  const gasHint = dep.chainId === 31337 ? "anvil ETH" : "HYPE";

  if (!isDeploymentReady(dep)) {
    return {
      ok: false,
      simOnly: true,
      error: "Live contracts not configured — booking local Live book",
      deployment: dep,
      gasHint,
    };
  }

  try {
    const account = privateKeyToAccount(RELAYER_KEY);
    const transport = http(dep.rpc);
    const publicClient = createPublicClient({ transport });
    const wallet = createWalletClient({ account, transport });

    try {
      await publicClient.getChainId();
    } catch {
      return {
        ok: false,
        simOnly: true,
        error: `RPC unreachable: ${dep.rpc}`,
        deployment: dep,
        gasHint,
      };
    }

    const symbol = body.symbol.toUpperCase();
    const pricee6 = BigInt(Math.round(body.entry * 1e6));
    const margine6 = BigInt(Math.round(body.margin * 1e6));
    const sizee6 = BigInt(Math.round(body.margin * body.leverage * 1e6));
    const side = body.side === "long" ? 0 : 1;

    await wallet.writeContract({
      address: dep.OracleRelay,
      abi: oracleRelayAbi,
      functionName: "pushPrice",
      args: [symbol, pricee6],
      chain: null,
      account,
    });

    const usdcBal = await publicClient.readContract({
      address: dep.MockUSDC,
      abi: mockUsdcAbi,
      functionName: "balanceOf",
      args: [account.address],
    });
    if (usdcBal < margine6) {
      await wallet.writeContract({
        address: dep.MockUSDC,
        abi: mockUsdcAbi,
        functionName: "mint",
        args: [account.address, margine6 * BigInt(10)],
        chain: null,
        account,
      });
    }

    await wallet.writeContract({
      address: dep.MockUSDC,
      abi: mockUsdcAbi,
      functionName: "approve",
      args: [dep.PerpEngine, margine6],
      chain: null,
      account,
    });

    const hash = await wallet.writeContract({
      address: dep.PerpEngine,
      abi: perpEngineAbi,
      functionName: "open",
      args: [symbol, side, sizee6, margine6],
      chain: null,
      account,
    });

    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    return {
      ok: true,
      simOnly: false,
      txHash: hash,
      blockNumber: Number(receipt.blockNumber),
      trader: account.address,
      deployment: dep,
      gasHint,
    };
  } catch (e) {
    return {
      ok: false,
      simOnly: true,
      error: e instanceof Error ? e.message : "live open failed",
      deployment: dep,
      gasHint,
    };
  }
}
