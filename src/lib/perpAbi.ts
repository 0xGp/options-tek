export const mockUsdcAbi = [
  {
    type: "function",
    name: "mint",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;

export const oracleRelayAbi = [
  {
    type: "function",
    name: "pushPrice",
    stateMutability: "nonpayable",
    inputs: [
      { name: "symbol", type: "string" },
      { name: "pricee6", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "getPrice",
    stateMutability: "view",
    inputs: [{ name: "symbol", type: "string" }],
    outputs: [
      { name: "pricee6", type: "uint256" },
      { name: "updatedAt", type: "uint256" },
      { name: "stale", type: "bool" },
    ],
  },
] as const;

export const perpEngineAbi = [
  {
    type: "function",
    name: "open",
    stateMutability: "nonpayable",
    inputs: [
      { name: "symbol", type: "string" },
      { name: "side", type: "uint8" },
      { name: "sizee6", type: "uint256" },
      { name: "margine6", type: "uint256" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    type: "function",
    name: "close",
    stateMutability: "nonpayable",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      { name: "pnle6", type: "int256" },
      { name: "payout", type: "uint256" },
    ],
  },
] as const;
