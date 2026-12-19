"use client";

import React from "react";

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
  const size = 104;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const clamped = total !== null ? Math.max(0, Math.min(100, total)) : 0;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    total === null
      ? "#334155"
      : total >= 90
        ? "#10B981"
        : total >= 60
          ? "#F59E0B"
          : "#F43F5E";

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
            stroke="#1E293B"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition:
                "stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold tracking-tight text-[#F8FAFC]">
            {total !== null ? total : "--"}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
            / 100
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2 text-xs">
        <div className="rounded-xl border border-sky-300/20 bg-slate-950/60 px-3 py-2">
          <div className="flex items-center justify-between text-[#CBD5E1]">
            <span>Decision</span>
            <span className="font-mono font-bold text-[#38BDF8]">
              {total !== null ? decisionScore : "--"} / 40
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-slate-950/60 px-3 py-2">
          <div className="flex items-center justify-between text-[#CBD5E1]">
            <span>Evidence F1</span>
            <span className="font-mono font-bold text-[#10B981]">
              {total !== null ? evidenceScore : "--"} / 60
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
