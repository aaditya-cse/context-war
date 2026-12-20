"use client";

import React, { useEffect, useRef } from "react";
import { playLightningStrike } from "@/lib/odinAudio";

export interface OdinforceCanvasProps {
  isScanning: boolean;
  surgeCounter?: number;
  mode?: "background" | "overlay";
}

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

interface Bolt {
  active: boolean;
  segments: Segment[];
  isGold: boolean;
  alpha: number;
  decay: number;
  impactX: number;
  impactY: number;
  pan: number;
}

interface Shockwave {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

const MAX_BOLTS = 2;
const MAX_SPARKS = 40;
const SPARK_COLORS = ["#F59E0B", "#FEF08A", "#38BDF8", "#34D399"];

/**
 * Recursive midpoint-displacement Lichtenberg fractal lightning generator.
 */
function midpointDisplace(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  offset: number,
  width: number,
  depth: number,
  out: Segment[]
) {
  if (depth <= 0) {
    out.push({ x1, y1, x2, y2, width });
    return;
  }

  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * offset;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * offset * 0.35;

  midpointDisplace(x1, y1, mx, my, offset * 0.52, width, depth - 1, out);
  midpointDisplace(mx, my, x2, y2, offset * 0.52, width, depth - 1, out);

  // Organic secondary fork
  if (depth >= 2 && Math.random() < 0.42 && out.length < 180) {
    const angle =
      Math.atan2(y2 - y1, x2 - x1) +
      (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.4);
    const len = Math.hypot(x2 - x1, y2 - y1) * 0.62;
    midpointDisplace(
      mx,
      my,
      mx + Math.cos(angle) * len,
      my + Math.sin(angle) * len,
      offset * 0.4,
      Math.max(0.65, width * 0.58),
      depth - 2,
      out
    );
  }
}

export function OdinforceCanvas({
  isScanning,
  surgeCounter = 0,
  mode = "background",
}: OdinforceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scanningRef = useRef(isScanning);
  const lastSurgeRef = useRef(surgeCounter);
  const spawnSurgeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scanningRef.current = isScanning;
  }, [isScanning]);

  useEffect(() => {
    if (surgeCounter !== lastSurgeRef.current) {
      lastSurgeRef.current = surgeCounter;
      spawnSurgeRef.current?.();
    }
  }, [surgeCounter]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let paused = document.hidden;

    const resize = () => {
      // Strictly cap DPR at 1.5 for zero-lag 60fps on 4K/Retina displays
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Pre-allocated object pools (hard-capped: 2 bolts, 40 sparks)
    const bolts: Bolt[] = Array.from({ length: MAX_BOLTS }, () => ({
      active: false,
      segments: [],
      isGold: false,
      alpha: 0,
      decay: 0.03,
      impactX: 0,
      impactY: 0,
      pan: 0,
    }));

    const shockwave: Shockwave = {
      active: false,
      x: 0,
      y: 0,
      radius: 0,
      maxRadius: 220,
      alpha: 0,
      color: "#F59E0B",
    };

    const sparks: Spark[] = Array.from({ length: MAX_SPARKS }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: 0.25 + Math.random() * 0.55,
      size: 1 + Math.random() * 1.8,
      alpha: 0.22 + Math.random() * 0.45,
      color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
    }));

    let flashAlpha = 0;
    let flashColor = "56, 189, 248";
    let mistPhase = 0;
    let nextStrikeAt = performance.now() + 900;

    const triggerBolt = (forceGold: boolean, centered = false) => {
      const slot = bolts.find((b) => !b.active) ?? bolts[0];
      slot.segments.length = 0;

      const leftSide = Math.random() < 0.5;
      const startX = centered
        ? width * (0.42 + Math.random() * 0.16)
        : leftSide
          ? width * (0.05 + Math.random() * 0.2)
          : width * (0.75 + Math.random() * 0.2);
      const endX = startX + (Math.random() - 0.5) * (centered ? 110 : 140);
      const endY = centered ? height * 0.46 : height * (0.55 + Math.random() * 0.3);

      midpointDisplace(
        startX,
        -10,
        endX,
        endY,
        forceGold ? 130 : 95,
        forceGold ? 2.8 : 2.1,
        5,
        slot.segments
      );

      slot.active = true;
      slot.isGold = forceGold;
      slot.alpha = 1;
      slot.decay = forceGold ? 0.024 : 0.032;
      slot.impactX = endX;
      slot.impactY = endY;
      slot.pan = (startX / Math.max(1, width)) * 2 - 1;

      flashAlpha = forceGold ? 0.28 : 0.14;
      flashColor = forceGold ? "245, 158, 11" : "56, 189, 248";

      document.documentElement.style.setProperty(
        "--flash-color",
        forceGold ? "rgba(245, 158, 11, 0.55)" : "rgba(56, 189, 248, 0.45)"
      );
      document.documentElement.style.setProperty("--flash-glow", "1");

      if (forceGold) {
        shockwave.active = true;
        shockwave.x = endX;
        shockwave.y = endY;
        shockwave.radius = 12;
        shockwave.maxRadius = Math.min(width, height) * 0.45;
        shockwave.alpha = 0.85;
        shockwave.color = "#F59E0B";
      }

      playLightningStrike(slot.pan, forceGold);
    };

    spawnSurgeRef.current = () => {
      triggerBolt(true, true);
    };

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        nextStrikeAt = performance.now() + 500;
        rafId = window.requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);

    const render = (now: number) => {
      if (paused) return;

      ctx.clearRect(0, 0, width, height);
      const scanning = scanningRef.current;

      // Low-lying drifting Bifrost Cyan + Odinforce Gold storm atmosphere
      mistPhase += scanning ? 0.012 : 0.004;
      const mistX = width * 0.5 + Math.sin(mistPhase) * width * 0.14;
      const mistGrad = ctx.createRadialGradient(
        mistX,
        height * 0.9,
        0,
        mistX,
        height * 0.9,
        Math.max(width, 900) * 0.65
      );
      mistGrad.addColorStop(
        0,
        scanning ? "rgba(245, 158, 11, 0.22)" : "rgba(56, 189, 248, 0.14)"
      );
      mistGrad.addColorStop(
        0.55,
        scanning ? "rgba(56, 189, 248, 0.10)" : "rgba(245, 158, 11, 0.07)"
      );
      mistGrad.addColorStop(1, "rgba(5, 8, 16, 0)");
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, height * 0.38, width, height * 0.62);

      // Ambient lightning platelight flash
      if (flashAlpha > 0.005) {
        ctx.fillStyle = `rgba(${flashColor}, ${flashAlpha})`;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.86;
        if (flashAlpha <= 0.02) {
          document.documentElement.style.setProperty("--flash-glow", "0");
        }
      }

      // Schedule procedural strikes
      if (now >= nextStrikeAt) {
        const isGold = scanning ? Math.random() < 0.72 : Math.random() < 0.22;
        triggerBolt(isGold, false);
        nextStrikeAt = scanning
          ? now + 750 + Math.random() * 850
          : now + 2600 + Math.random() * 2100;
      }

      // Render active Lichtenberg bolts
      for (const bolt of bolts) {
        if (!bolt.active) continue;
        const glow = bolt.isGold ? "#F59E0B" : "#38BDF8";
        const core = bolt.isGold ? "#FEF08A" : "#E0F2FE";

        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = glow;
        ctx.globalAlpha = bolt.alpha * 0.65;
        for (const seg of bolt.segments) {
          ctx.lineWidth = seg.width * 2.6;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }

        ctx.strokeStyle = core;
        ctx.globalAlpha = bolt.alpha;
        for (const seg of bolt.segments) {
          ctx.lineWidth = seg.width * 0.8;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
        ctx.restore();

        bolt.alpha -= bolt.decay;
        if (bolt.alpha <= 0.01) {
          bolt.active = false;
        }
      }

      // Expanding Odinforce micro-shockwave ring
      if (shockwave.active) {
        ctx.save();
        ctx.strokeStyle = shockwave.color;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = shockwave.alpha;
        ctx.beginPath();
        ctx.arc(shockwave.x, shockwave.y, shockwave.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        shockwave.radius += 11;
        shockwave.alpha *= 0.91;
        if (shockwave.radius >= shockwave.maxRadius || shockwave.alpha <= 0.02) {
          shockwave.active = false;
        }
      }

      // Render rising plasma sparks (pool of 40)
      for (const s of sparks) {
        s.y -= s.vy * (scanning ? 1.8 : 1);
        s.x += s.vx;
        if (s.y < -8) {
          s.y = height + 8;
          s.x = Math.random() * width;
        }
        ctx.globalAlpha = Math.min(0.9, s.alpha * (scanning ? 1.3 : 1));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      spawnSurgeRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.documentElement.style.setProperty("--flash-glow", "0");
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={
        mode === "overlay"
          ? "pointer-events-none absolute inset-0 z-10 overflow-hidden mix-blend-screen"
          : "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050810]"
      }
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
