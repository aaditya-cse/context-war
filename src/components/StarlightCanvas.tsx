"use client";

import React, { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  color: string;
}

interface ShootingStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

const STAR_COUNT = 84;
const STAR_COLORS = ["#FFFDF7", "#F3E1A6", "#DCE3F0"];

/**
 * Rolls-Royce Starlight Headliner + Pantheon Grille Light Sweep (60fps).
 * - Fixed z-0, pointer-events-none, DPR capped at <= 1.5
 * - Auto-pauses rAF when tab is hidden
 * - Respects prefers-reduced-motion
 */
export function StarlightCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let paused = false;
    let sweepX = -0.35;
    let nextShootAt = performance.now() + 5500 + Math.random() * 3500;

    const stars: Star[] = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.55 + Math.random() * 1.15,
      baseAlpha: 0.22 + Math.random() * 0.58,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.018,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    }));

    const shooter: ShootingStar = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      len: 110,
      alpha: 0,
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.globalAlpha = s.baseAlpha * 0.85;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    resize();
    if (reduced) {
      drawStaticFrame();
      window.addEventListener("resize", () => {
        resize();
        drawStaticFrame();
      });
      return;
    }

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        rafId = window.requestAnimationFrame(render);
      } else {
        window.cancelAnimationFrame(rafId);
      }
    };

    const render = (now: number) => {
      if (paused) return;
      ctx.clearRect(0, 0, width, height);

      // Slow horizontal champagne-gold showroom light sweep across vertical grille lines
      sweepX += 0.0009;
      if (sweepX > 1.35) sweepX = -0.35;
      const gx = sweepX * width;
      const sweepGrad = ctx.createLinearGradient(gx - 220, 0, gx + 220, 0);
      sweepGrad.addColorStop(0, "rgba(212, 175, 55, 0)");
      sweepGrad.addColorStop(0.5, "rgba(212, 175, 55, 0.055)");
      sweepGrad.addColorStop(1, "rgba(212, 175, 55, 0)");
      ctx.fillStyle = sweepGrad;
      ctx.fillRect(0, 0, width, height);

      // Fiber-optic twinkling starlight headliner
      for (const s of stars) {
        s.phase += s.speed;
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
        const alpha = s.baseAlpha * twinkle;
        const px = s.x * width;
        const py = s.y * height;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(px, py, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.radius > 1.25 && twinkle > 0.78) {
          ctx.globalAlpha = alpha * 0.28;
          ctx.beginPath();
          ctx.arc(px, py, s.radius * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Occasional refined diagonal shooting star (every ~6-9s)
      if (!shooter.active && now >= nextShootAt) {
        shooter.active = true;
        shooter.x = width * (0.15 + Math.random() * 0.5);
        shooter.y = height * (0.04 + Math.random() * 0.28);
        shooter.vx = 6.5;
        shooter.vy = 2.8;
        shooter.len = 95 + Math.random() * 55;
        shooter.alpha = 0.85;
        nextShootAt = now + 6200 + Math.random() * 3200;
      }

      if (shooter.active) {
        const tailX = shooter.x - shooter.vx * 14;
        const tailY = shooter.y - shooter.vy * 14;
        const grad = ctx.createLinearGradient(shooter.x, shooter.y, tailX, tailY);
        grad.addColorStop(0, `rgba(243, 225, 166, ${shooter.alpha})`);
        grad.addColorStop(1, "rgba(243, 225, 166, 0)");

        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.25;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(shooter.x, shooter.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        shooter.x += shooter.vx;
        shooter.y += shooter.vy;
        shooter.alpha *= 0.965;
        if (shooter.alpha < 0.03 || shooter.x > width + 160 || shooter.y > height + 160) {
          shooter.active = false;
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#06070A]"
      style={{ contain: "layout paint" }}
    >
      {/* Ultra-subtle Pantheon Grille architectural vertical slats */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0px, transparent 58px, #E5E7EB 58px, #E5E7EB 59px)",
        }}
      />
      {/* Midnight-graphite ambient center halo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 18%, rgba(18, 22, 34, 0.9) 0%, rgba(6, 7, 10, 0) 72%)",
        }}
      />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </div>
  );
}
