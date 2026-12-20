"use client";

import React, { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";

export interface ScoreGaugeSVGProps {
  total: number | null;
  decisionScore: number;
  evidenceScore: number;
}

export function ScoreGaugeSVG({
  total,
  decisionScore,
  evidenceScore,
}: ScoreGaugeSVGProps) {
  const [displayTotal, setDisplayTotal] = useState<number>(0);

  useEffect(() => {
    if (total === null) {
      setDisplayTotal(0);
      return;
    }
    const controls = animate(0, total, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayTotal(Math.round(latest)),
    });
    return () => controls.stop();
  }, [total]);

  const size = 104;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const clamped = total !== null ? Math.max(0, Math.min(100, total)) : 0;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    total === null
      ? "#1F2430"
      : total >= 90
        ? "#10B981"
        : total >= 60
          ? "#F59E0B"
          : "#E11D48";

  return (
    <div className="flex items-center gap-4">
      <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Score gauge: ${total ?? 0} out of 100`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#121622"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold tracking-tight text-[#F5F5F7]">
            {total !== null ? displayTotal : "--"}
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
            / 100
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2 text-xs">
        <div className="rounded-sm border border-[#D4AF37]/20 bg-[#06070A]/80 px-3 py-2">
          <div className="flex items-center justify-between text-[#9CA3AF]">
            <span className="font-mono">DECISION</span>
            <span className="font-mono font-bold text-[#E5E7EB]">
              {total !== null ? decisionScore : "--"} / 40
            </span>
          </div>
        </div>
        <div className="rounded-sm border border-[#D4AF37]/20 bg-[#06070A]/80 px-3 py-2">
          <div className="flex items-center justify-between text-[#9CA3AF]">
            <span className="font-mono">EVIDENCE F1</span>
            <span className="font-mono font-bold text-[#D4AF37]">
              {total !== null ? evidenceScore : "--"} / 60
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
