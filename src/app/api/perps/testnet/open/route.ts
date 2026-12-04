import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import {
  activeTestnetDeployment,
  isDeploymentReady,
} from "@/lib/deployments";
import { mockUsdcAbi, oracleRelayAbi, perpEngineAbi } from "@/lib/perpAbi";

const ANVIL_KEY =
  (process.env.ANVIL_PRIVATE_KEY as `0x${string}` | undefined) ??
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

/**
 * Open a long/short on local Anvil / Elysium testnet PerpEngine.
 * Pushes HL mark into OracleRelay, mints tUSDC if needed, then open().
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      symbol: string;
      side: "long" | "short";
      entry: number;
      margin: number;
      leverage: number;
    };

    const dep = activeTestnetDeployment();
    if (!isDeploymentReady(dep)) {
      return NextResponse.json(
        {
          ok: false,
          simOnly: true,
          error: "Testnet contracts not configured",
          deployment: dep,
        },
        { status: 503 },
      );
    }

    const account = privateKeyToAccount(ANVIL_KEY);
    const transport = http(dep.rpc);
    const publicClient = createPublicClient({ transport });
    const wallet = createWalletClient({ account, transport });

    // Ensure chain is reachable
    try {
      await publicClient.getChainId();
    } catch {
      return NextResponse.json(
        {
          ok: false,
          simOnly: true,
          error: `RPC unreachable: ${dep.rpc}`,
          deployment: dep,
        },
        { status: 503 },
      );
    }

    const symbol = body.symbol.toUpperCase();
    const pricee6 = BigInt(Math.round(body.entry * 1e6));
    const margine6 = BigInt(Math.round(body.margin * 1e6));
    const sizee6 = BigInt(Math.round(body.margin * body.leverage * 1e6));
    const side = body.side === "long" ? 0 : 1;

    // Fund gas on anvil if empty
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

    return NextResponse.json({
      ok: true,
      simOnly: false,
      txHash: hash,
      blockNumber: Number(receipt.blockNumber),
      trader: account.address,
      deployment: {
        chainId: dep.chainId,
        name: dep.name,
        PerpEngine: dep.PerpEngine,
      },
      gasHint: dep.chainId === 31337 ? "anvil ETH" : "HYPE",
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "testnet open failed";
    return NextResponse.json(
      { ok: false, simOnly: true, error: message },
      { status: 500 },
    );
  }
}
