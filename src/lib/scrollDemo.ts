export type DemoDrop = {
  id: string;
  index: number;
  name: string;
  handle: string;
  side: "call" | "put";
  note: string;
  pnl: string;
  avatar: string;
  color: string;
};

/** Scroll-story candles — illustrative BTC path. */
export function buildDemoCandles(count = 48) {
  const candles: {
    i: number;
    open: number;
    high: number;
    low: number;
    close: number;
    label: string;
  }[] = [];
  let price = 61200;
  for (let i = 0; i < count; i++) {
    const drift = Math.sin(i / 5) * 420 + Math.cos(i / 3.1) * 180;
    const open = price;
    const close = Math.max(54000, open + drift * 0.35 - 40);
    const high = Math.max(open, close) + 180 + (i % 4) * 30;
    const low = Math.min(open, close) - 160 - (i % 3) * 25;
    candles.push({
      i,
      open,
      high,
      low,
      close,
      label: i % 8 === 0 ? `D${Math.floor(i / 8) + 1}` : "",
    });
    price = close;
  }
  return candles;
}

export const DEMO_DROPS: DemoDrop[] = [
  {
    id: "d1",
    index: 8,
    name: "Maya",
    handle: "maya_hl",
    side: "call",
    note: "Opened 7d call · floor $150",
    pnl: "+$42",
    avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=maya&backgroundColor=2ec48e",
    color: "#2ec48e",
  },
  {
    id: "d2",
    index: 16,
    name: "Kenji",
    handle: "kj_delta",
    side: "put",
    note: "Put before the wick · floor $80",
    pnl: "+$19",
    avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=kenji&backgroundColor=e05d5d",
    color: "#e05d5d",
  },
  {
    id: "d3",
    index: 24,
    name: "Nova",
    handle: "nova_room",
    side: "call",
    note: "Hard Floor on · ATM",
    pnl: "−$61",
    avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=nova&backgroundColor=636363",
    color: "#a0a0a0",
  },
  {
    id: "d4",
    index: 32,
    name: "Ibrahim",
    handle: "ibr_opt",
    side: "call",
    note: "14d conviction · budget $500",
    pnl: "+$186",
    avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=ibrahim&backgroundColor=2ec48e",
    color: "#2ec48e",
  },
  {
    id: "d5",
    index: 40,
    name: "Sable",
    handle: "sable_x",
    side: "put",
    note: "Floor closed the wick",
    pnl: "−$150",
    avatar: "https://api.dicebear.com/9.x/shapes/svg?seed=sable&backgroundColor=e05d5d",
    color: "#e05d5d",
  },
];
