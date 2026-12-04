"use client";

import { useEffect, useRef } from "react";
import type { Candle } from "@/lib/candleSim";

const UP = "#2ec48e";
const DOWN = "#e05d5d";
const GRID = "rgba(255,255,255,0.06)";
const AXIS = "rgba(255,255,255,0.38)";
const CROSS = "rgba(255,255,255,0.22)";

type Props = {
  candles: Candle[];
  className?: string;
};

/**
 * Clean trading-style OHLC canvas: candles + volume, right price axis.
 */
export function CandleReplayCanvas({ candles, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const candlesRef = useRef(candles);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);

  candlesRef.current = candles;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let running = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = () => {
      const series = candlesRef.current;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      ctx.clearRect(0, 0, w, h);
      if (series.length === 0) return;

      const padL = 12;
      const padR = 64;
      const padT = 16;
      const padB = 28;
      const volH = Math.max(48, h * 0.18);
      const priceH = h - padT - padB - volH - 8;
      const plotW = w - padL - padR;

      let min = Infinity;
      let max = -Infinity;
      let maxVol = 0;
      for (const c of series) {
        min = Math.min(min, c.low);
        max = Math.max(max, c.high);
        maxVol = Math.max(maxVol, c.volume);
      }
      const span = Math.max(max - min, 1);
      min -= span * 0.04;
      max += span * 0.04;

      const yPrice = (p: number) => padT + ((max - p) / (max - min)) * priceH;
      const slot = plotW / series.length;
      const bodyW = Math.max(5, Math.min(18, slot * 0.78));

      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = padT + (priceH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
      }

      const volTop = padT + priceH + 10;
      for (let i = 0; i < series.length; i++) {
        const c = series[i];
        const x = padL + i * slot + slot / 2;
        const vh = (c.volume / Math.max(maxVol, 1)) * (volH - 6);
        const isUp = c.close >= c.open;
        ctx.fillStyle = isUp ? "rgba(46,196,142,0.35)" : "rgba(224,93,93,0.35)";
        const bw = Math.max(2, bodyW * 0.9);
        ctx.beginPath();
        roundRect(ctx, x - bw / 2, volTop + (volH - 6) - vh, bw, Math.max(vh, 1), 2);
        ctx.fill();
      }

      for (let i = 0; i < series.length; i++) {
        const c = series[i];
        const x = padL + i * slot + slot / 2;
        const isUp = c.close >= c.open;
        const color = isUp ? UP : DOWN;
        const yH = yPrice(c.high);
        const yL = yPrice(c.low);
        const yO = yPrice(c.open);
        const yC = yPrice(c.close);
        const top = Math.min(yO, yC);
        const bot = Math.max(yO, yC);
        const bodyH = Math.max(1.5, bot - top);

        ctx.strokeStyle = color;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(x, yH);
        ctx.lineTo(x, yL);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        roundRect(ctx, x - bodyW / 2, top, bodyW, bodyH, Math.min(2.5, bodyW / 2));
        ctx.fill();
      }

      ctx.fillStyle = AXIS;
      ctx.font = "500 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      for (let i = 0; i < 5; i++) {
        const p = max - ((max - min) / 4) * i;
        const y = padT + (priceH / 4) * i;
        ctx.fillText(formatAxis(p), w - padR + 8, y);
      }

      const last = series[series.length - 1];
      const ly = yPrice(last.close);
      const lastUp = last.close >= last.open;
      ctx.strokeStyle = CROSS;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, ly);
      ctx.lineTo(w - padR, ly);
      ctx.stroke();
      ctx.setLineDash([]);

      const tag = formatAxis(last.close);
      ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      const tw = ctx.measureText(tag).width + 12;
      ctx.fillStyle = lastUp ? UP : DOWN;
      ctx.beginPath();
      roundRect(ctx, w - padR + 4, ly - 10, tw, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#0b0b0b";
      ctx.textAlign = "left";
      ctx.fillText(tag, w - padR + 10, ly);

      const hover = hoverRef.current;
      if (hover && !reduce) {
        const idx = Math.min(
          series.length - 1,
          Math.max(0, Math.floor((hover.x - padL) / slot)),
        );
        const c = series[idx];
        const x = padL + idx * slot + slot / 2;
        ctx.strokeStyle = "rgba(255,255,255,0.2)";
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + priceH);
        ctx.stroke();
        ctx.fillStyle = "rgba(12,12,12,0.92)";
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        const boxW = 128;
        const boxH = 72;
        const bx = Math.min(w - padR - boxW - 8, Math.max(padL, x + 10));
        const by = padT + 8;
        ctx.beginPath();
        roundRect(ctx, bx, by, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.font = "500 10px ui-sans-serif, system-ui, sans-serif";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(`O  ${formatAxis(c.open)}`, bx + 10, by + 18);
        ctx.fillText(`H  ${formatAxis(c.high)}`, bx + 10, by + 34);
        ctx.fillText(`L  ${formatAxis(c.low)}`, bx + 10, by + 50);
        ctx.fillStyle = c.close >= c.open ? UP : DOWN;
        ctx.fillText(`C  ${formatAxis(c.close)}`, bx + 10, by + 66);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint();
    };

    const loop = () => {
      if (!running) return;
      paint();
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      hoverRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      hoverRef.current = null;
    };

    resize();
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className={className}>
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden />
    </div>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, Math.max(0, w / 2), Math.max(0, h / 2));
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function formatAxis(n: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: n >= 1000 ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(n);
}
