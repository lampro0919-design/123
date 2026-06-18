"use client";

import { useState, useEffect } from "react";
import MonthCalendar from "./MonthCalendar";
import AIPlanner from "./AIPlanner";
import Link from "next/link";
import type { UserId } from "@/lib/users";
import type { DDay } from "@/lib/types";
import { DDAY_COLORS } from "@/lib/types";
import { getTodayString, calcDDayDiff, formatDDayLabel } from "@/lib/date";

const COLOR_ACCENTS: Record<string, string> = {
  red: "bg-red-300", blue: "bg-blue-300", green: "bg-emerald-300",
  yellow: "bg-amber-200", purple: "bg-violet-300", orange: "bg-orange-200",
};
const COLOR_TEXT: Record<string, string> = {
  red: "text-red-500", blue: "text-blue-500", green: "text-emerald-600",
  yellow: "text-amber-500", purple: "text-violet-500", orange: "text-orange-400",
};

type Props = {
  initialYear: number;
  initialMonth: number;
  userId: UserId;
  defaultWakeOffset: number;
};

export default function CalendarTabs({ initialYear, initialMonth, userId, defaultWakeOffset }: Props) {
  const [aiOpen, setAiOpen] = useState(false);
  const [rangeMode, setRangeMode] = useState(false);
  const [ddays, setDDays] = useState<DDay[]>([]);
  const today = getTodayString();

  useEffect(() => {
    fetch("/api/ddays").then((r) => r.json()).then((d) => setDDays(d.ddays ?? []));
  }, [userId]);

  const topDDays = ddays.slice(0, 3);

  return (
    <div>
      {/* 버튼 행 */}
      <div className="flex items-center gap-1.5 mb-2">
        <button
          onClick={() => { setRangeMode((v) => !v); setAiOpen(false); }}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all border shrink-0 ${
            rangeMode
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white border-gray-200 text-gray-500 hover:border-blue-200 hover:text-blue-500"
          }`}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          기간설정
        </button>
        <button
          onClick={() => { setAiOpen((v) => !v); setRangeMode(false); }}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all border shrink-0 ${
            aiOpen
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white border-gray-200 text-gray-500 hover:border-blue-200 hover:text-blue-500"
          }`}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          AI입력
        </button>
      </div>

      {/* D-day 행 */}
      <div className="flex gap-1.5 mb-4">
        {topDDays.length === 0 ? (
          <Link href="/dday"
            className="flex-1 flex items-center justify-center h-7 rounded-lg border border-dashed border-gray-200 text-xs text-gray-300 hover:border-blue-200 hover:text-blue-300 transition-colors">
            D-day 추가
          </Link>
        ) : (
          topDDays.map((d) => {
            const diff = calcDDayDiff(d.targetDate, today);
            const accent = COLOR_ACCENTS[d.color] ?? "bg-gray-300";
            const textColor = COLOR_TEXT[d.color] ?? "text-gray-500";
            const isDDay = diff === 0;
            const isPast = diff < 0;
            return (
              <Link key={d.id} href="/dday"
                className="flex flex-1 min-w-0 items-center h-8 rounded-lg overflow-hidden border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-1 self-stretch shrink-0 ${accent}`} />
                <div className="flex items-baseline gap-1.5 px-2 min-w-0 flex-1">
                  <span className="text-xs font-medium text-gray-700 truncate leading-none">{d.name}</span>
                  <span className={`text-xs font-bold leading-none shrink-0 ${
                    isDDay ? "text-amber-500" : isPast ? "text-gray-300" : textColor
                  }`}>{formatDDayLabel(diff)}</span>
                </div>
              </Link>
            );
          })
        )}
        {ddays.length > 3 && (
          <Link href="/dday"
            className="shrink-0 flex items-center justify-center w-8 h-8 rounded-lg border border-gray-100 bg-white text-xs text-gray-400 hover:text-blue-500 transition-colors">
            +{ddays.length - 3}
          </Link>
        )}
      </div>

      {/* AI 패널 */}
      {aiOpen && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-semibold text-gray-800">AI 일정 입력</p>
              <p className="text-xs text-gray-400 mt-0.5">말로 입력하거나 식단표 사진을 올려보세요</p>
            </div>
            <button onClick={() => setAiOpen(false)}
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">×</button>
          </div>
          <AIPlanner />
        </div>
      )}

      <MonthCalendar
        key={userId}
        initialYear={initialYear}
        initialMonth={initialMonth}
        rangeMode={rangeMode}
        onRangeModeChange={setRangeMode}
        defaultWakeOffset={defaultWakeOffset}
      />
    </div>
  );
}
