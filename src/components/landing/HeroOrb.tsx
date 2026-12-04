"use client";

import { useEffect, useRef } from "react";

type Node = {
  ox: number;
  oy: number;
  oz: number;
};

const LABELS = [
  { text: "DELTA…", angle: -2.1 },
  { text: "FLOOR…", angle: -1.35 },
  { text: "ORACLE…", angle: 0.35 },
];

/**
 * Canton-style radial network sphere.
 * Brightens as the pointer moves toward the orb.
 */
export function HeroOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes: Node[] = [];
    const count = 88;
    const golden = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = golden * i;
      nodes.push({
        ox: Math.cos(theta) * radius,
        oy: y,
        oz: Math.sin(theta) * radius,
      });
    }

    let raf = 0;
    let running = true;
    let t0 = performance.now();
    let boost = 0;
    let targetBoost = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.min(parent.clientWidth, parent.clientHeight);
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(event.clientX - cx, event.clientY - cy);
      const reach = Math.max(rect.width, rect.height) * 0.95;
      targetBoost = Math.max(0, 1 - dist / reach);
    };

    const project = (n: Node, s: number, rotY: number, rotX: number) => {
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const x1 = n.ox * cy + n.oz * sy;
      let z1 = -n.ox * sy + n.oz * cy;
      const y1 = n.oy * cx - z1 * sx;
      z1 = n.oy * sx + z1 * cx;
      const depth = (z1 + 2.2) / 3.2;
      return {
        x: s / 2 + x1 * s * 0.38,
        y: s / 2 + y1 * s * 0.38,
        z: z1,
        depth,
      };
    };

    const draw = (now: number) => {
      if (!running) return;
      const size = canvas.clientWidth;
      const elapsed = reduce ? 0 : (now - t0) * 0.001;
      boost += (targetBoost - boost) * 0.08;

      const rotY = elapsed * (0.22 + boost * 0.28);
      const rotX = Math.sin(elapsed * 0.35) * 0.18;
      const beat = 0.55 + Math.sin(elapsed * (1.4 + boost * 3.2)) * (0.08 + boost * 0.18);
      const shine = 1 + boost * 1.35;

      ctx.clearRect(0, 0, size, size);

      const projected = nodes
        .map((n) => project(n, size, rotY, rotX))
        .sort((a, b) => a.z - b.z);

      const coreX = size / 2;
      const coreY = size / 2;

      for (const p of projected) {
        const alpha = Math.min(1, (0.08 + p.depth * 0.28) * shine);
        ctx.beginPath();
        ctx.moveTo(coreX, coreY);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = `rgba(210, 230, 255, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > size * 0.14) continue;
          const alpha = Math.min(
            1,
            (1 - dist / (size * 0.14)) * 0.16 * Math.min(a.depth, b.depth) * shine,
          );
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(230, 240, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      for (const p of projected) {
        const r = 1.2 + p.depth * 2.2 * (1 + boost * 0.35);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, (0.35 + p.depth * 0.55) * shine)})`;
        ctx.fill();
      }

      const glowR = size * (0.12 + boost * 0.08);
      const glow = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, glowR);
      glow.addColorStop(0, `rgba(255,255,255,${Math.min(1, 0.95 * beat * shine)})`);
      glow.addColorStop(0.35, `rgba(180,210,255,${Math.min(1, 0.45 * beat * shine)})`);
      glow.addColorStop(1, "rgba(180,210,255,0)");
      ctx.beginPath();
      ctx.arc(coreX, coreY, glowR, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.font = `500 ${Math.max(10, size * 0.022)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillStyle = `rgba(255,255,255,${0.55 + boost * 0.35})`;
      ctx.textAlign = "center";
      for (const label of LABELS) {
        const a = label.angle + rotY * 0.15;
        const lx = coreX + Math.cos(a) * size * 0.42;
        const ly = coreY + Math.sin(a) * size * 0.42;
        ctx.fillText(label.text, lx, ly);
      }

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    draw(performance.now());
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
        return;
      }
      if (!running) {
        running = true;
        t0 = performance.now();
        if (!reduce) raf = requestAnimationFrame(draw);
        else draw(0);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(72vw,640px)]">
      <canvas ref={canvasRef} className="h-full w-full" aria-hidden />
    </div>
  );
}
