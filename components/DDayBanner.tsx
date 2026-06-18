"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { DDay } from "@/lib/types";
import { DDAY_COLORS } from "@/lib/types";
import { getTodayString, calcDDayDiff, formatDDayLabel } from "@/lib/date";

const COLOR_ACCENTS: Record<string, string> = {
  red:    "bg-red-300",
  blue:   "bg-blue-300",
  green:  "bg-emerald-300",
  yellow: "bg-amber-200",
  purple: "bg-violet-300",
  orange: "bg-orange-200",
};

const COLOR_TEXT: Record<string, string> = {
  red:    "text-red-600",
  blue:   "text-blue-600",
  green:  "text-emerald-600",
  yellow: "text-amber-600",
  purple: "text-violet-600",
  orange: "text-orange-500",
};

export default function DDayBanner() {
  const [ddays, setDDays] = useState<DDay[]>([]);
  const today = getTodayString();

  useEffect(() => {
    fetch("/api/ddays")
      .then((r) => r.json())
      .then((d) => setDDays(d.ddays ?? []));
  }, []);

  if (ddays.length === 0) return null;

  const rows: DDay[][] = [];
  for (let i = 0; i < ddays.length; i += 4) rows.push(ddays.slice(i, i + 4));

  return (
    <div className="mb-4 space-y-1.5">
      {rows.map((row, ri) => (
        <div key={ri} className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
          {row.map((d) => {
            const diff = calcDDayDiff(d.targetDate, today);
            const isDDay = diff === 0;
            const isPast = diff < 0;
            const accent = COLOR_ACCENTS[d.color] ?? "bg-gray-400";
            const textColor = COLOR_TEXT[d.color] ?? "text-gray-600";

            return (
              <Link
                key={d.id}
                href="/dday"
                className="flex items-center gap-0 rounded-xl overflow-hidden border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`w-1 self-stretch ${accent} shrink-0`} />
                <div className="flex items-center justify-between flex-1 px-3 py-2 min-w-0">
                  <span className="text-xs font-medium text-gray-700 truncate">{d.name}</span>
                  <span className={`text-sm font-bold shrink-0 ml-2 ${
                    isDDay ? "text-amber-500" : isPast ? "text-gray-300" : textColor
                  }`}>
                    {formatDDayLabel(diff)}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
