"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface CircuitBackgroundProps {
  isScanning: boolean;
}

const LEFT_TRACES = [
  "M 0 110 H 120 L 165 155 V 290 L 210 335 H 270",
  "M 0 260 H 85 L 130 305 V 470 L 90 510 H 0",
  "M 0 580 H 140 L 190 530 H 255",
  "M 40 820 H 150 L 200 770 V 660 L 245 615 H 310",
  "M 0 740 H 75 L 115 700 V 600",
];

const RIGHT_TRACES = [
  "M 1440 120 H 1310 L 1265 165 V 310 L 1215 360 H 1160",
  "M 1440 280 H 1350 L 1305 325 V 480 L 1345 520 H 1440",
  "M 1440 600 H 1295 L 1245 550 H 1185",
  "M 1400 810 H 1280 L 1230 760 V 650 L 1180 600 H 1120",
  "M 1440 730 H 1365 L 1320 685 V 585",
];

const CORNER_NODES = [
  { cx: 165, cy: 155 },
  { cx: 210, cy: 335 },
  { cx: 270, cy: 335 },
  { cx: 130, cy: 305 },
  { cx: 190, cy: 530 },
  { cx: 255, cy: 530 },
  { cx: 200, cy: 770 },
  { cx: 310, cy: 615 },
  { cx: 1265, cy: 165 },
  { cx: 1215, cy: 360 },
  { cx: 1160, cy: 360 },
  { cx: 1305, cy: 325 },
  { cx: 1245, cy: 550 },
  { cx: 1185, cy: 550 },
  { cx: 1230, cy: 760 },
  { cx: 1120, cy: 600 },
];

export function CircuitBackground({ isScanning }: CircuitBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();
  const allTraces = [...LEFT_TRACES, ...RIGHT_TRACES];
  const baseOpacity = isScanning ? 0.42 : 0.24;
  const pulseDuration = isScanning ? 1.85 : 4.2;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle Precision Grid */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: isScanning ? 0.22 : 0.13,
          backgroundImage:
            "linear-gradient(to right, rgba(56, 189, 248, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.22) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 40%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,1) 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 40%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,1) 100%)",
        }}
      />

      {/* Edge & Corner PCB Circuit Traces + Flowing Pulses */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full transition-opacity duration-500"
        style={{ opacity: baseOpacity }}
        fill="none"
      >
        <defs>
          <filter id="circuit-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="pulse-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="1" />
            <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Base Trace Paths */}
        {allTraces.map((d, idx) => (
          <path
            key={`trace-${idx}`}
            d={d}
            stroke={idx % 2 === 0 ? "#0EA5E9" : "#38BDF8"}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.45"
          />
        ))}

        {/* Corner Via Nodes */}
        {CORNER_NODES.map((node, idx) => (
          <g key={`node-${idx}`}>
            <circle
              cx={node.cx}
              cy={node.cy}
              r="3.2"
              fill="#07101E"
              stroke="#38BDF8"
              strokeWidth="1.4"
            />
            {!prefersReducedMotion && (
              <motion.circle
                cx={node.cx}
                cy={node.cy}
                r="1.8"
                fill="#7DD3FC"
                animate={{ opacity: [0.35, 1, 0.35] }}
                transition={{
                  duration: isScanning ? 1.1 : 2.8,
                  repeat: Infinity,
                  delay: (idx % 5) * 0.35,
                  ease: "easeInOut",
                }}
              />
            )}
          </g>
        ))}

        {/* Flowing Cyan Data Light Pulses */}
        {!prefersReducedMotion &&
          allTraces.map((d, idx) => (
            <motion.path
              key={`pulse-${idx}-${isScanning ? "fast" : "idle"}`}
              d={d}
              stroke="#38BDF8"
              strokeWidth={isScanning ? "2.4" : "2"}
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#circuit-glow)"
              initial={{ pathLength: 0.14, pathOffset: 0, opacity: 0 }}
              animate={{
                pathOffset: [0, 0.92],
                opacity: [0, isScanning ? 1 : 0.85, 0],
              }}
              transition={{
                duration: pulseDuration + (idx % 3) * 0.45,
                repeat: Infinity,
                repeatDelay: isScanning ? 0.25 : 0.9,
                delay: (idx % 5) * 0.3,
                ease: "linear",
              }}
            />
          ))}
      </svg>
    </div>
  );
}
