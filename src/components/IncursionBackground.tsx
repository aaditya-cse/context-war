"use client";

import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface IncursionBackgroundProps {
  isScanning: boolean;
}

const OUTER_TICKS = Array.from({ length: 48 }, (_, i) => i * 7.5);
const INNER_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);
const RUNE_GLYPHS = Array.from({ length: 12 }, (_, i) => i * 30);

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

interface LightningBolt {
  segments: BoltSegment[];
  coreColor: string;
  glowColor: string;
  alpha: number;
  decay: number;
  flashX: number;
  flashY: number;
  flashRadius: number;
  kind: "thor" | "odinforce" | "doomsday";
}

interface StormParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  color: string;
  depth: number;
}

function generateBranch(
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  depth: number,
  out: BoltSegment[]
) {
  if (depth <= 0 || length < 10) return;

  const steps = depth === 3 ? 9 : depth === 2 ? 6 : 4;
  const stepLen = length / steps;
  let cx = x;
  let cy = y;
  let currentAngle = angle;

  for (let i = 0; i < steps; i += 1) {
    currentAngle += (Math.random() - 0.5) * 0.65;
    const nx = cx + Math.cos(currentAngle) * stepLen;
    const ny = cy + Math.sin(currentAngle) * stepLen;
    out.push({ x1: cx, y1: cy, x2: nx, y2: ny, width });

    if (depth > 1 && Math.random() < 0.38) {
      const branchDir = Math.random() < 0.5 ? -1 : 1;
      generateBranch(
        nx,
        ny,
        currentAngle + branchDir * (0.42 + Math.random() * 0.45),
        length * (0.45 + Math.random() * 0.2),
        Math.max(0.7, width * 0.58),
        depth - 1,
        out
      );
    }

    cx = nx;
    cy = ny;
  }
}

function createLightningBolt(width: number, height: number): LightningBolt {
  const roll = Math.random();
  let kind: LightningBolt["kind"] = "thor";
  if (roll > 0.72) {
    kind = "odinforce";
  } else if (roll > 0.52) {
    kind = "doomsday";
  }

  const segments: BoltSegment[] = [];
  const sideLeft = Math.random() < 0.5;

  if (kind === "doomsday") {
    const startX = sideLeft ? width * (0.04 + Math.random() * 0.22) : width * (0.74 + Math.random() * 0.22);
    const startY = height * (0.68 + Math.random() * 0.22);
    const angle = sideLeft ? -0.35 + (Math.random() - 0.5) * 0.25 : Math.PI + 0.35 + (Math.random() - 0.5) * 0.25;
    generateBranch(startX, startY, angle, Math.min(width, 460) * 0.75, 2.2, 3, segments);
    return {
      segments,
      coreColor: "#ECFDF5",
      glowColor: "#34D399",
      alpha: 0.9,
      decay: 0.022,
      flashX: startX,
      flashY: startY,
      flashRadius: Math.max(width, height) * 0.28,
      kind,
    };
  }

  const startX = sideLeft ? width * (0.06 + Math.random() * 0.26) : width * (0.68 + Math.random() * 0.26);
  const startY = -10;
  const angle = Math.PI / 2 + (sideLeft ? 0.14 : -0.14) + (Math.random() - 0.5) * 0.22;
  generateBranch(startX, startY, angle, height * (0.48 + Math.random() * 0.26), kind === "odinforce" ? 2.8 : 2.3, 3, segments);

  return {
    segments,
    coreColor: kind === "odinforce" ? "#FEF3C7" : "#E0F2FE",
    glowColor: kind === "odinforce" ? "#F59E0B" : "#38BDF8",
    alpha: kind === "odinforce" ? 0.95 : 0.92,
    decay: 0.024,
    flashX: startX,
    flashY: height * 0.18,
    flashRadius: Math.max(width, height) * 0.36,
    kind,
  };
}

function createParticles(width: number, height: number, count: number): StormParticle[] {
  const palette = ["#F59E0B", "#38BDF8", "#34D399", "#FDE68A", "#7DD3FC"];
  return Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vy: 0.18 + Math.random() * 0.52,
    vx: (Math.random() - 0.5) * 0.22,
    size: 0.9 + Math.random() * 1.9,
    alpha: 0.22 + Math.random() * 0.52,
    color: palette[Math.floor(Math.random() * palette.length)],
    depth: 0.4 + Math.random() * 0.9,
  }));
}

export function IncursionBackground({ isScanning }: IncursionBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scanningRef = useRef(isScanning);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    scanningRef.current = isScanning;
  }, [isScanning]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / Math.max(1, width) - 0.5) * 2;
      mouseRef.current.y = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const particles = createParticles(width, height, 44);
    const bolts: LightningBolt[] = [];
    let nextStrikeAt = performance.now() + 900;
    let pendingDoubleFlashAt = 0;

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const scanning = scanningRef.current;

      // Spawn procedural branching lightning
      if (now >= nextStrikeAt) {
        bolts.push(createLightningBolt(width, height));
        if (Math.random() < 0.35) {
          pendingDoubleFlashAt = now + 130 + Math.random() * 110;
        }
        nextStrikeAt = scanning
          ? now + 750 + Math.random() * 850
          : now + 2500 + Math.random() * 2000;
      }

      if (pendingDoubleFlashAt > 0 && now >= pendingDoubleFlashAt) {
        bolts.push(createLightningBolt(width, height));
        pendingDoubleFlashAt = 0;
      }

      // Draw lightning bolts & ambient thunder glow
      for (let i = bolts.length - 1; i >= 0; i -= 1) {
        const bolt = bolts[i];
        const a = Math.max(0, bolt.alpha);

        // Ambient cloud flash
        const grad = ctx.createRadialGradient(
          bolt.flashX,
          bolt.flashY,
          0,
          bolt.flashX,
          bolt.flashY,
          bolt.flashRadius
        );
        grad.addColorStop(
          0,
          bolt.kind === "odinforce"
            ? `rgba(245, 158, 11, ${a * 0.16})`
            : bolt.kind === "doomsday"
              ? `rgba(52, 211, 153, ${a * 0.15})`
              : `rgba(56, 189, 248, ${a * 0.17})`
        );
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Outer electric glow
        ctx.save();
        ctx.lineCap = "round";
        ctx.shadowColor = bolt.glowColor;
        ctx.shadowBlur = 18;
        ctx.strokeStyle = bolt.glowColor;
        ctx.globalAlpha = a * 0.72;
        for (const seg of bolt.segments) {
          ctx.lineWidth = seg.width * 2.1;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }

        // Crisp hot core
        ctx.shadowBlur = 4;
        ctx.strokeStyle = bolt.coreColor;
        ctx.globalAlpha = a;
        for (const seg of bolt.segments) {
          ctx.lineWidth = seg.width * 0.72;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }
        ctx.restore();

        bolt.alpha -= bolt.decay * (scanning ? 0.85 : 1);
        if (bolt.alpha <= 0.01) {
          bolts.splice(i, 1);
        }
      }

      // Draw rising sparks, Odinforce embers & incursion motes
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      for (const p of particles) {
        p.y -= p.vy * (scanning ? 1.85 : 1);
        p.x += p.vx;

        if (p.y < -12) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 10;
        if (p.x > width + 12) p.x = -10;

        const px = p.x + mx * 14 * p.depth;
        const py = p.y + my * 10 * p.depth;

        ctx.save();
        ctx.globalAlpha = Math.min(0.95, p.alpha * (scanning ? 1.35 : 1));
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [prefersReducedMotion]);

  const outerDuration = isScanning ? 16 : 62;
  const innerDuration = isScanning ? 11 : 42;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #030607 0%, #07110D 52%, #060B12 100%)",
      }}
    >
      {/* Layer 1: Drifting Layered Storm Clouds / Nebula Fog */}
      <div
        className={`storm-cloud absolute -top-28 -left-24 h-[520px] w-[520px] rounded-full blur-3xl ${
          isScanning ? "opacity-95" : "opacity-75"
        } transition-opacity duration-500`}
        style={{
          background:
            "radial-gradient(circle, rgba(29, 118, 28, 0.30) 0%, rgba(21, 36, 22, 0.14) 50%, transparent 72%)",
        }}
      />
      <div
        className={`storm-cloud-alt absolute -top-24 -right-24 h-[540px] w-[540px] rounded-full blur-3xl ${
          isScanning ? "opacity-95" : "opacity-75"
        } transition-opacity duration-500`}
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(14, 165, 233, 0.10) 52%, transparent 74%)",
        }}
      />
      <div
        className={`storm-cloud absolute bottom-[-140px] left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full blur-3xl ${
          isScanning ? "opacity-90" : "opacity-70"
        } transition-opacity duration-500`}
        style={{
          background:
            "radial-gradient(circle, rgba(245, 158, 11, 0.20) 0%, rgba(29, 118, 28, 0.14) 48%, transparent 74%)",
        }}
      />

      {/* Layer 2: Engraved Bifrost / Multiversal Incursion Rune Ring & Horizon Fracture */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-opacity duration-500"
        style={{ opacity: isScanning ? 0.42 : 0.28 }}
        fill="none"
      >
        <defs>
          <linearGradient id="horizon-fracture" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0" />
            <stop offset="30%" stopColor="#34D399" stopOpacity="0.65" />
            <stop offset="52%" stopColor="#F59E0B" stopOpacity="0.7" />
            <stop offset="75%" stopColor="#38BDF8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer Bifrost Rune Ring */}
        <motion.g
          style={{ originX: "720px", originY: "420px" }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: outerDuration, repeat: Infinity, ease: "linear" }}
        >
          <circle cx="720" cy="420" r="395" stroke="#585855" strokeWidth="1.2" strokeOpacity="0.5" />
          <circle
            cx="720"
            cy="420"
            r="412"
            stroke="#1D761C"
            strokeWidth="1.8"
            strokeDasharray="95 160 45 190"
            strokeOpacity="0.75"
          />
          <circle
            cx="720"
            cy="420"
            r="426"
            stroke="#38BDF8"
            strokeWidth="1"
            strokeDasharray="35 220 65 180"
            strokeOpacity="0.5"
          />
          {OUTER_TICKS.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const len = deg % 30 === 0 ? 15 : deg % 15 === 0 ? 10 : 6;
            const x1 = 720 + Math.cos(rad) * 384;
            const y1 = 420 + Math.sin(rad) * 384;
            const x2 = 720 + Math.cos(rad) * (384 + len);
            const y2 = 420 + Math.sin(rad) * (384 + len);
            return (
              <line
                key={`ot-${deg}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={deg % 90 === 0 ? "#F59E0B" : deg % 30 === 0 ? "#34D399" : "#585855"}
                strokeWidth={deg % 30 === 0 ? "1.6" : "0.9"}
                strokeOpacity="0.7"
              />
            );
          })}
          {RUNE_GLYPHS.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const gx = 720 + Math.cos(rad) * 365;
            const gy = 420 + Math.sin(rad) * 365;
            return (
              <polygon
                key={`rg-${deg}`}
                points={`${gx},${gy - 6} ${gx + 4},${gy} ${gx},${gy + 6} ${gx - 4},${gy}`}
                stroke="#B48A4E"
                strokeWidth="1.1"
                strokeOpacity="0.6"
                fill="rgba(245, 158, 11, 0.08)"
              />
            );
          })}
        </motion.g>

        {/* Inner Counter-Rotating Odinforce Ring */}
        <motion.g
          style={{ originX: "720px", originY: "420px" }}
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={{ duration: innerDuration, repeat: Infinity, ease: "linear" }}
        >
          <circle
            cx="720"
            cy="420"
            r="270"
            stroke="#F59E0B"
            strokeWidth="1.2"
            strokeDasharray="65 130 30 140"
            strokeOpacity="0.58"
          />
          <circle
            cx="720"
            cy="420"
            r="254"
            stroke="#34D399"
            strokeWidth="1.3"
            strokeDasharray="48 180"
            strokeOpacity="0.6"
          />
          {INNER_TICKS.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 720 + Math.cos(rad) * 259;
            const y1 = 420 + Math.sin(rad) * 259;
            const x2 = 720 + Math.cos(rad) * 270;
            const y2 = 420 + Math.sin(rad) * 270;
            return (
              <line
                key={`it-${deg}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={deg % 45 === 0 ? "#38BDF8" : "#B48A4E"}
                strokeWidth="1.1"
                strokeOpacity="0.6"
              />
            );
          })}
        </motion.g>

        {/* Faint Jagged Horizon / Incursion Fracture Silhouette */}
        <path
          d="M 0 760 L 140 738 L 230 755 L 360 722 L 480 744 L 610 715 L 720 736 L 835 708 L 960 742 L 1090 718 L 1220 748 L 1340 726 L 1440 752"
          stroke="url(#horizon-fracture)"
          strokeWidth="1.6"
        />
        <path
          d="M 0 760 L 140 738 L 230 755 L 360 722 L 480 744 L 610 715 L 720 736 L 835 708 L 960 742 L 1090 718 L 1220 748 L 1340 726 L 1440 752 L 1440 900 L 0 900 Z"
          fill="rgba(3, 6, 7, 0.52)"
        />
      </svg>

      {/* Layer 3: Live HTML5 Canvas for Procedural Lightning & Rising Storm Sparks */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
        />
      )}

      {/* Subtle Edge Vignette for Razor-Sharp Foreground Readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 72% at 50% 44%, transparent 0%, rgba(3, 6, 7, 0.52) 100%)",
        }}
      />
    </div>
  );
}
