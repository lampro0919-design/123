"use client";

import Link from "next/link";
import type { DailyPlan } from "@/lib/types";
import { DAY_TYPE_COLORS, DAY_TYPE_LABELS } from "@/lib/types";
import { getDayOfWeekLabel, calcDepartureTime, formatTime } from "@/lib/date";
import { getHolidayName } from "@/lib/holidays";

type Props = {
  date: string;
  plan: DailyPlan | null;
  isToday: boolean;
  compact?: boolean;
  dimmed?: boolean;
  selected?: boolean;
  onSelect?: (date: string) => void;
};

export default function DayCell({ date, plan, isToday, compact = false, dimmed = false, selected = false, onSelect }: Props) {
  const day = parseInt(date.split("-")[2]);
  const dayOfWeek = getDayOfWeekLabel(date);
  const isWeekend = dayOfWeek === "일" || dayOfWeek === "토";
  const holiday = !dimmed ? getHolidayName(date) : null;
  const isRed = isWeekend || !!holiday;
  const bgColor = dimmed ? "bg-gray-50" : (plan ? DAY_TYPE_COLORS[plan.dayType].bg : "bg-white");
  const departureTime = plan?.workStart
    ? calcDepartureTime(plan.workStart, plan.commuteOffsetMinutes)
    : null;

  if (compact) {
    const showBadge = !dimmed && plan && plan.dayType !== "normal";
    const cls = `block p-1.5 rounded-lg border ${bgColor} ${
      selected ? "border-blue-400 ring-2 ring-blue-200" :
      isToday ? "border-slate-300 ring-1 ring-slate-200" : "border-gray-100"
    } hover:shadow-sm transition-shadow min-h-[56px] ${dimmed ? "opacity-40" : ""}`;
    const content = (
      <>
        <span className={`text-sm font-bold ${
          isToday ? "text-slate-500" : isRed ? "text-rose-400" : "text-gray-500"
        }`}>{day}</span>
        {!dimmed && holiday && (
          <p className="text-xs text-red-400 truncate leading-tight mt-0.5">{holiday}</p>
        )}
        {showBadge && (
          <span className={`mt-0.5 inline-block text-[10px] leading-tight px-0.5 py-0.5 rounded font-medium whitespace-nowrap ${DAY_TYPE_COLORS[plan!.dayType].badge}`}>
            {plan!.customDayType || DAY_TYPE_LABELS[plan!.dayType]}
          </span>
        )}
        {!dimmed && plan?.mainEvent && !showBadge && (
          <p className="text-xs text-yellow-600 mt-0.5">★</p>
        )}
      </>
    );
    return onSelect
      ? <div onClick={() => !dimmed && onSelect(date)} className={cls + " cursor-pointer"}>{content}</div>
      : <Link href={`/day/${date}`} className={cls}>{content}</Link>;
  }

  const cls = `block p-2 rounded-lg border ${bgColor} ${
    selected ? "border-blue-400 ring-2 ring-blue-200" :
    isToday ? "border-slate-300 ring-2 ring-slate-200" : "border-gray-100"
  } hover:shadow-md transition-shadow ${dimmed ? "opacity-40" : ""}`;
  const content = (
    <>
      <div className="flex items-center gap-1 mb-1">
        <span className={`text-sm font-bold ${
          isToday ? "text-slate-500" : isRed ? "text-rose-400" : dimmed ? "text-gray-400" : "text-gray-800"
        }`}>{day} {dayOfWeek}</span>
        {!dimmed && plan && plan.dayType !== "normal" && (
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${DAY_TYPE_COLORS[plan.dayType].badge}`}>
            {plan.customDayType || DAY_TYPE_LABELS[plan.dayType]}
          </span>
        )}
      </div>
      {!dimmed && holiday && (
        <p className="text-xs text-red-400 font-medium mb-0.5">{holiday}</p>
      )}
      {!dimmed && plan && (
        <div className="space-y-0.5 text-xs text-gray-600">
          {departureTime && (
            <p className="text-blue-600 font-medium">
              출발 {departureTime} / 출근 {formatTime(plan.workStart)}
            </p>
          )}
          {plan.lunchMenu && <p>점심 {plan.lunchMenu}</p>}
          {plan.dinnerMenu && <p>저녁 {plan.dinnerMenu}</p>}
          {plan.exerciseTime && <p>운동 {formatTime(plan.exerciseTime)}</p>}
          {plan.mainEvent && <p className="text-yellow-700 font-medium">★ {plan.mainEvent}</p>}
        </div>
      )}
    </>
  );
  return onSelect
    ? <div onClick={() => !dimmed && onSelect(date)} className={cls + " cursor-pointer"}>{content}</div>
    : <Link href={`/day/${date}`} className={cls}>{content}</Link>;
}
