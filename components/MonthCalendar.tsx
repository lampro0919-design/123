"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { DailyPlan, DayType } from "@/lib/types";
import { DAY_TYPE_LABELS, DAY_TYPE_COLORS } from "@/lib/types";
import { getCalendarGrid, getPrevMonth, getNextMonth, getTodayString, getDatesBetween, formatDate, calcDepartureTime, calcWakeUpTime, formatTime } from "@/lib/date";
import type { CalendarCell } from "@/lib/date";
import DayCell from "./DayCell";

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
const RANGE_DAY_TYPES: DayType[] = ["business_trip", "holiday", "important", "normal"];

type Props = {
  initialYear: number;
  initialMonth: number;
  rangeMode: boolean;
  onRangeModeChange: (v: boolean) => void;
  defaultWakeOffset: number;
};

export default function MonthCalendar({ initialYear, initialMonth, rangeMode, onRangeModeChange, defaultWakeOffset }: Props) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [plans, setPlans] = useState<Map<string, DailyPlan>>(new Map());
  const [loading, setLoading] = useState(true);
  const today = getTodayString();
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const [rangeDayType, setRangeDayType] = useState<DayType>("business_trip");
  const [rangeCustom, setRangeCustom] = useState("");
  const [applying, setApplying] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const fetchPlans = useCallback(async (y: number, m: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/plans/month?year=${y}&month=${m}`);
      const data = await res.json();
      const map = new Map<string, DailyPlan>();
      (data.plans || []).forEach((p: DailyPlan) => map.set(p.date, p));
      setPlans(map);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPlans(year, month); }, [year, month, fetchPlans]);

  function goPrev() {
    const { year: y, month: m } = getPrevMonth(year, month);
    setYear(y); setMonth(m);
  }
  function goNext() {
    const { year: y, month: m } = getNextMonth(year, month);
    setYear(y); setMonth(m);
  }

  function handleDateClick(date: string) {
    if (rangeMode) {
      if (!rangeStart || (rangeStart && rangeEnd)) {
        setRangeStart(date); setRangeEnd(null);
      } else {
        const s = date < rangeStart ? date : rangeStart;
        const e = date < rangeStart ? rangeStart : date;
        setRangeStart(s); setRangeEnd(e);
      }
    } else {
      setSelectedDate(prev => prev === date ? null : date);
    }
  }

  async function applyRange() {
    if (!rangeStart || !rangeEnd) return;
    setApplying(true);
    try {
      await fetch("/api/plans/range", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: rangeStart, endDate: rangeEnd,
          dayType: rangeCustom ? "personal" : rangeDayType,
          customDayType: rangeCustom || null,
        }),
      });
      await fetchPlans(year, month);
      setRangeStart(null); setRangeEnd(null); onRangeModeChange(false);
    } finally {
      setApplying(false);
    }
  }

  function cancelRange() {
    onRangeModeChange(false); setRangeStart(null); setRangeEnd(null); setHoverDate(null); setRangeCustom("");
  }

  const highlightDates = (() => {
    if (!rangeStart) return new Set<string>();
    const end = rangeEnd ?? hoverDate;
    if (!end) return new Set([rangeStart]);
    const s = rangeStart < end ? rangeStart : end;
    const e = rangeStart < end ? end : rangeStart;
    return new Set(getDatesBetween(s, e));
  })();

  const grid: CalendarCell[] = getCalendarGrid(year, month);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button onClick={goPrev} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-xl transition-colors">‹</button>
        <h2 className="text-xl font-bold text-gray-900">{year}년 {month}월</h2>
        <button onClick={goNext} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-xl transition-colors">›</button>
      </div>

      {rangeMode && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-600 font-medium">
            {!rangeStart ? "시작 날짜 클릭" : !rangeEnd ? "종료 날짜 클릭" : `${rangeStart} ~ ${rangeEnd}`}
          </span>
          {rangeStart && rangeEnd && (
            <>
              <select
                value={rangeDayType}
                onChange={(e) => { setRangeDayType(e.target.value as DayType); setRangeCustom(""); }}
                className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {RANGE_DAY_TYPES.map((t) => (
                  <option key={t} value={t}>{DAY_TYPE_LABELS[t]}</option>
                ))}
              </select>
              <input
                type="text"
                value={rangeCustom}
                onChange={(e) => setRangeCustom(e.target.value.slice(0, 5))}
                placeholder="직접입력"
                maxLength={5}
                className={`w-20 text-sm border rounded-lg px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-blue-300 ${
                  rangeCustom ? "border-blue-400 bg-blue-50" : "border-gray-200"
                }`}
              />
              <button
                onClick={applyRange}
                disabled={applying}
                className="text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {applying ? "적용 중..." : "적용"}
              </button>
            </>
          )}
          <button onClick={cancelRange} className="text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors">
            취소
          </button>
        </div>
      )}

      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d, i) => (
          <div key={d} className={`text-center text-xs font-medium py-1 ${
            i === 0 || i === 6 ? "text-rose-400" : "text-gray-500"
          }`}>{d}</div>
        ))}
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center text-gray-400 text-sm">불러오는 중...</div>
      ) : (
        <div className="grid grid-cols-7 gap-1">
          {grid.map((cell, idx) => {
            const { date, isCurrentMonth } = cell;
            const inRange = rangeMode && highlightDates.has(date);
            const isStart = date === rangeStart;
            const isEndDate = date === rangeEnd;

            return (
              <div
                key={idx}
                onMouseEnter={() => rangeMode && setHoverDate(date)}
                onMouseLeave={() => rangeMode && setHoverDate(null)}
                className={`${inRange ? "ring-2 ring-blue-400 rounded-lg" : ""} ${isStart || isEndDate ? "ring-2 ring-blue-600 rounded-lg" : ""}`}
              >
                {rangeMode ? (
                  <div onClick={() => handleDateClick(date)} className="cursor-pointer">
                    <RangeCell
                      date={date}
                      plan={plans.get(date) ?? null}
                      isToday={date === today}
                      inRange={inRange}
                      isStart={isStart}
                      isEnd={isEndDate}
                      dimmed={!isCurrentMonth}
                    />
                  </div>
                ) : (
                  <>
                    <div className="hidden md:block">
                      <DayCell date={date} plan={isCurrentMonth ? (plans.get(date) ?? null) : null} isToday={date === today} dimmed={!isCurrentMonth} selected={selectedDate === date} onSelect={handleDateClick} />
                    </div>
                    <div className="md:hidden">
                      <DayCell date={date} plan={isCurrentMonth ? (plans.get(date) ?? null) : null} isToday={date === today} compact dimmed={!isCurrentMonth} selected={selectedDate === date} onSelect={handleDateClick} />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* 인라인 브리핑 */}
      {selectedDate && (() => {
        const plan = plans.get(selectedDate) ?? null;
        const departure = plan?.workStart ? calcDepartureTime(plan.workStart, plan.commuteOffsetMinutes) : null;
        const wake = departure ? calcWakeUpTime(departure, defaultWakeOffset) : null;
        const dayType = plan?.dayType ?? "normal";
        const showBadge = plan && (plan.customDayType || dayType !== "normal");
        return (
          <div className="mt-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-gray-900">{formatDate(selectedDate)}</span>
              <div className="flex items-center gap-2">
                <Link href={`/day/${selectedDate}`}
                  className="text-xs px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  수정
                </Link>
                <button onClick={() => setSelectedDate(null)}
                  className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 text-lg leading-none">×</button>
              </div>
            </div>
            {showBadge && (
              <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium mb-2 ${DAY_TYPE_COLORS[dayType].badge}`}>
                {plan!.customDayType || DAY_TYPE_LABELS[dayType]}
              </span>
            )}
            {!plan ? (
              <p className="text-sm text-gray-300">입력된 일정이 없습니다</p>
            ) : (
              <div className="space-y-1 text-sm text-gray-600">
                {wake && <p className="text-purple-500 font-medium">⏰ 기상 {wake}</p>}
                {departure && <p className="text-blue-500 font-medium">🚶 출발 {departure} / 출근 {formatTime(plan.workStart)}</p>}
                {plan.lunchMenu && <p>🍱 점심 {plan.lunchMenu}</p>}
                {plan.dinnerMenu && <p>🍽 저녁 {plan.dinnerMenu}</p>}
                {plan.exerciseTime && <p>💪 운동 {formatTime(plan.exerciseTime)}</p>}
                {plan.mainEvent && <p className="text-yellow-700 font-medium">★ {plan.mainEvent}</p>}
                {plan.memo && <p className="text-gray-400">{plan.memo}</p>}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}

function RangeCell({ date, plan, isToday, inRange, isStart, isEnd, dimmed }: {
  date: string; plan: DailyPlan | null; isToday: boolean;
  inRange: boolean; isStart: boolean; isEnd: boolean; dimmed?: boolean;
}) {
  const day = parseInt(date.split("-")[2]);
  const dayOfWeek = new Date(date + "T00:00:00").getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const bg = plan ? DAY_TYPE_COLORS[plan.dayType].bg : "bg-white";

  return (
    <div className={`p-1.5 rounded-lg border min-h-[52px] flex flex-col items-center justify-center gap-0.5 ${
      isStart || isEnd ? "border-blue-500 bg-blue-100" :
      inRange ? "border-blue-200 bg-blue-50" :
      `border-gray-100 ${bg}`
    } ${dimmed ? "opacity-40" : ""}`}>
      <span className={`text-sm font-bold ${
        isToday ? "text-slate-500" : isWeekend ? "text-red-500" : "text-gray-800"
      }`}>{day}</span>
      {!dimmed && plan && plan.dayType !== "normal" && (
        <span className={`text-xs px-1 rounded ${DAY_TYPE_COLORS[plan.dayType].badge}`}>
          {DAY_TYPE_LABELS[plan.dayType]}
        </span>
      )}
    </div>
  );
}
