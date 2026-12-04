import { NextResponse } from "next/server";
import { createPublicClient, http } from "viem";
import {
  activeTestnetDeployment,
  isDeploymentReady,
} from "@/lib/deployments";

export async function GET() {
  const dep = activeTestnetDeployment();
  if (!isDeploymentReady(dep)) {
    return NextResponse.json({
      online: false,
      ready: false,
      deployment: dep,
      error: "Missing contract addresses",
    });
  }

  try {
    const client = createPublicClient({ transport: http(dep.rpc) });
    const chainId = await client.getChainId();
    const block = await client.getBlockNumber();
    return NextResponse.json({
      online: true,
      ready: true,
      chainId,
      block: Number(block),
      deployment: dep,
    });
  } catch (e) {
    return NextResponse.json({
      online: false,
      ready: true,
      deployment: dep,
      error: e instanceof Error ? e.message : "rpc down",
    });
  }
}
