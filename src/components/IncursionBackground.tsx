"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface IncursionBackgroundProps {
  isScanning: boolean;
}

const OUTER_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);
const INNER_TICKS = Array.from({ length: 24 }, (_, i) => i * 15);
const DUST_MOTES = [
  { x: 140, y: 180, r: 1.4, delay: 0 },
  { x: 340, y: 620, r: 1.1, delay: 0.9 },
  { x: 590, y: 120, r: 1.6, delay: 1.7 },
  { x: 860, y: 740, r: 1.3, delay: 0.5 },
  { x: 1120, y: 240, r: 1.5, delay: 1.3 },
  { x: 1290, y: 580, r: 1.2, delay: 2.1 },
  { x: 720, y: 450, r: 1.1, delay: 0.4 },
  { x: 240, y: 420, r: 1.3, delay: 1.8 },
];

export function IncursionBackground({ isScanning }: IncursionBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();
  const outerDuration = isScanning ? 16 : 64;
  const innerDuration = isScanning ? 12 : 46;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full transition-opacity duration-500"
        style={{ opacity: isScanning ? 0.34 : 0.18 }}
        fill="none"
      >
        {/* Outer Counter-Clockwise Multiversal Ring */}
        <motion.g
          style={{ originX: "720px", originY: "450px" }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{
            duration: outerDuration,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <circle
            cx="720"
            cy="450"
            r="375"
            stroke="#585855"
            strokeWidth="1"
            strokeOpacity="0.45"
          />
          <circle
            cx="720"
            cy="450"
            r="390"
            stroke="#1D761C"
            strokeWidth="1.5"
            strokeDasharray="110 210 55 240"
            strokeOpacity="0.65"
          />
          {OUTER_TICKS.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 720 + Math.cos(rad) * 366;
            const y1 = 450 + Math.sin(rad) * 366;
            const len = deg % 30 === 0 ? 14 : 7;
            const x2 = 720 + Math.cos(rad) * (366 + len);
            const y2 = 450 + Math.sin(rad) * (366 + len);
            return (
              <line
                key={`ot-${deg}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={deg % 90 === 0 ? "#34D399" : "#585855"}
                strokeWidth={deg % 30 === 0 ? "1.4" : "0.9"}
                strokeOpacity="0.6"
              />
            );
          })}
        </motion.g>

        {/* Inner Counter-Rotating Ring */}
        <motion.g
          style={{ originX: "720px", originY: "450px" }}
          animate={prefersReducedMotion ? undefined : { rotate: -360 }}
          transition={{
            duration: innerDuration,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <circle
            cx="720"
            cy="450"
            r="255"
            stroke="#B48A4E"
            strokeWidth="1"
            strokeDasharray="70 160 35 180"
            strokeOpacity="0.45"
          />
          <circle
            cx="720"
            cy="450"
            r="242"
            stroke="#34D399"
            strokeWidth="1.2"
            strokeDasharray="45 190"
            strokeOpacity="0.55"
          />
          {INNER_TICKS.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 720 + Math.cos(rad) * 246;
            const y1 = 450 + Math.sin(rad) * 246;
            const x2 = 720 + Math.cos(rad) * 255;
            const y2 = 450 + Math.sin(rad) * 255;
            return (
              <line
                key={`it-${deg}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#B48A4E"
                strokeWidth="1"
                strokeOpacity="0.5"
              />
            );
          })}
        </motion.g>

        {/* Sparse Drifting Dust Motes */}
        {DUST_MOTES.map((mote, idx) => (
          <motion.circle
            key={`mote-${idx}`}
            cx={mote.x}
            cy={mote.y}
            r={mote.r}
            fill={idx % 2 === 0 ? "#34D399" : "#B48A4E"}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [0, -18, 0],
                    opacity: [0.25, 0.75, 0.25],
                  }
            }
            transition={{
              duration: isScanning ? 2.4 : 6,
              repeat: Infinity,
              delay: mote.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </svg>
    </div>
  );
}
