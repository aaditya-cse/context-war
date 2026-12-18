"use client";

import React from "react";
import type { ContextWarTestCase } from "@/data/testCases";
import type { AnalysisResult, ContextWarRequest, Decision } from "@/types/contextWar";

export interface DrivePosterCardProps {
  activePreset: ContextWarTestCase | null;
  activeRequest: ContextWarRequest;
  analysis: AnalysisResult | null;
}

interface PosterMeta {
  orgTag: string;
  headline: string;
  criteria: string;
  headerBg: string;
}

const POSTER_META: Record<string, PosterMeta> = {
  "case-01-nexa-asha-demo": {
    orgTag: "PLACEMENT CELL NOTICE #01",
    headline: "NEXA CORP DRIVE",
    criteria: "MIN CGPA 7.0 | 0 BACKLOGS",
    headerBg: "bg-[#2563EB]",
  },
  "case-02-correction-ineligible-to-eligible": {
    orgTag: "SCHOLARSHIP BOARD #02",
    headline: "MERIT SCHOLARSHIP",
    criteria: "CGPA >= 8.0 | ATTENDANCE >= 85%",
    headerBg: "bg-[#8B5CF6]",
  },
  "case-03-correction-eligible-to-ineligible": {
    orgTag: "CLOUD LAB FELLOWSHIP #03",
    headline: "CLOUD FELLOWSHIP",
    criteria: ">= 120 CREDITS | NO PROBATION",
    headerBg: "bg-[#FF5A5F]",
  },
  "case-04-single-disqualifier-minimal": {
    orgTag: "GLOBAL EXCHANGE #04",
    headline: "EXCHANGE PROGRAM",
    criteria: "IELTS >= 7.0 | CGPA >= 7.5 | 0 FAILS",
    headerBg: "bg-[#2563EB]",
  },
  "case-05-draft-policy-trap": {
    orgTag: "INNOVATION GRANT #05",
    headline: "ROBOTICS GRANT",
    criteria: "2ND/3RD YR | CGPA >= 7.5",
    headerBg: "bg-[#F59E0B]",
  },
  "case-06-informal-email-trap": {
    orgTag: "HOSTEL OFFICE #06",
    headline: "SINGLE-ROOM ALLOTMENT",
    criteria: "4TH YEAR | 0 PENDING DUES",
    headerBg: "bg-[#10B981]",
  },
  "case-07-missing-required-record": {
    orgTag: "AI RESEARCH LAB #07",
    headline: "AI ASSISTANTSHIP",
    criteria: "FACULTY ENDORSEMENT + PYTHON CERT",
    headerBg: "bg-[#F59E0B]",
  },
  "case-08-equal-authority-conflict": {
    orgTag: "HONORS SENATE #08",
    headline: "UNDERGRAD HONORS",
    criteria: ">= 40 VERIFIED RESEARCH CREDITS",
    headerBg: "bg-[#8B5CF6]",
  },
  "case-09-superseded-policy-version": {
    orgTag: "CAMPUS INCUBATOR #09",
    headline: "STARTUP INCUBATOR",
    criteria: "TEAM <= 4 | PROTOTYPE DEMO",
    headerBg: "bg-[#2563EB]",
  },
  "case-10-single-disqualifier-income-cap": {
    orgTag: "ACCOUNTS OFFICE #10",
    headline: "NEED FEE WAIVER",
    criteria: "INCOME <= 6L | CGPA >= 6.5",
    headerBg: "bg-[#FF5A5F]",
  },
  "case-11-missing-medical-clearance": {
    orgTag: "EXPEDITION CLUB #11",
    headline: "HIMALAYAN TREK",
    criteria: "SAFETY WORKSHOP + HEALTH CLEARANCE",
    headerBg: "bg-[#F59E0B]",
  },
  "case-12-correction-and-draft-combo": {
    orgTag: "AI INTERNSHIP #12",
    headline: "SUMMER AI INTERNSHIP",
    criteria: "ATTENDANCE >= 75% | >= 1 PAPER",
    headerBg: "bg-[#10B981]",
  },
};

const STAMP_STYLE: Record<
  Decision,
  { text: string; border: string; bg: string; color: string }
> = {
  eligible: {
    text: "ELIGIBLE",
    border: "border-[#10B981]",
    bg: "bg-[#ECFDF5]/95",
    color: "text-[#059669]",
  },
  ineligible: {
    text: "INELIGIBLE",
    border: "border-[#FF5A5F]",
    bg: "bg-[#FFF1F2]/95",
    color: "text-[#E11D48]",
  },
  insufficient_info: {
    text: "NEEDS INFO",
    border: "border-[#F59E0B]",
    bg: "bg-[#FFFBEB]/95",
    color: "text-[#D97706]",
  },
};

export function DrivePosterCard({
  activePreset,
  activeRequest,
  analysis,
}: DrivePosterCardProps) {
  const meta: PosterMeta = (activePreset && POSTER_META[activePreset.case_id]) || {
    orgTag: "CUSTOM CASE PACKET",
    headline: activeRequest.case_id.toUpperCase(),
    criteria: `${activeRequest.documents.length} DOCUMENTS LOADED`,
    headerBg: "bg-[#2563EB]",
  };

  const stamp = analysis ? STAMP_STYLE[analysis.decision] : null;

  return (
    <div className="clay-card relative flex h-full flex-col justify-between overflow-hidden border-2 border-[#18181B]/12">
      {/* Colour-Blocked Noticeboard Header */}
      <div className={`${meta.headerBg} px-5 py-3.5 text-white`}>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold tracking-widest uppercase opacity-90">
            {meta.orgTag}
          </span>
          <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-bold">
            30 RECS
          </span>
        </div>
        <h3 className="font-display mt-1 text-lg font-bold tracking-tight">
          {meta.headline}
        </h3>
      </div>

      {/* Poster Body */}
      <div className="relative flex flex-1 flex-col justify-between bg-[#FFFDF8] p-5">
        <div className="space-y-2">
          <div className="inline-block rounded-md bg-[#FFFBF2] border border-zinc-200 px-2.5 py-1 font-mono text-[11px] font-bold text-[#18181B]">
            {meta.criteria}
          </div>
          <p className="text-xs leading-relaxed text-[#52525B] line-clamp-3">
            {activeRequest.question}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-dashed border-zinc-300 pt-3 font-mono text-[10px] text-[#52525B]">
          <span>CASE: {activeRequest.case_id.slice(0, 18)}</span>
          <span>{analysis ? `PROOF: ${analysis.evidence.join(", ")}` : "PENDING SEAL"}</span>
        </div>

        {/* Animated Rubber-Stamp Seal on Decision */}
        {stamp && (
          <div
            key={`${activeRequest.case_id}-${analysis?.decision}`}
            className={`animate-stamp-slam pointer-events-none absolute right-4 bottom-10 rounded-xl border-[3px] px-3.5 py-1.5 font-mono text-sm font-black tracking-widest shadow-md ${stamp.border} ${stamp.bg} ${stamp.color}`}
          >
            {stamp.text}
          </div>
        )}
      </div>
    </div>
  );
}
