"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { DailyPlan } from "@/lib/types";
import { DAY_TYPE_COLORS } from "@/lib/types";
import { formatDate, calcDepartureTime, calcWakeUpTime, formatTime, addDays, getTodayString } from "@/lib/date";
import StatusBadge from "./StatusBadge";

type Props = {
  initialDate: string;
  initialPlan: DailyPlan | null;
};

export default function TodayPanel({ initialDate, initialPlan }: Props) {
  const [date, setDate] = useState(initialDate);
  const [plan, setPlan] = useState<DailyPlan | null>(initialPlan);
  const [loading, setLoading] = useState(false);
  const todayStr = getTodayString();

  useEffect(() => {
    if (date === initialDate) return;
    setLoading(true);
    fetch(`/api/plans?date=${date}`)
      .then((r) => r.json())
      .then((d) => setPlan(d.plan ?? null))
      .finally(() => setLoading(false));
  }, [date, initialDate]);

  function go(offset: number) {
    setDate((d) => addDays(d, offset));
  }

  const bgColor = plan ? DAY_TYPE_COLORS[plan.dayType].bg : "bg-white";
  const departureTime = plan?.workStart
    ? calcDepartureTime(plan.workStart, plan.commuteOffsetMinutes)
    : null;
  const wakeUpTime = departureTime ? calcWakeUpTime(departureTime) : null;
  const isToday = date === todayStr;

  return (
    <div className={`rounded-2xl border border-gray-200 shadow-sm p-6 ${bgColor}`}>
      {/* 날짜 네비게이션 */}
      <div className="flex items-center justify-between mb-1">
        <button
          onClick={() => go(-1)}
          className="p-2 rounded-lg hover:bg-black/5 text-gray-500 text-xl leading-none transition-colors"
        >
          ‹
        </button>
        <div className="text-center">
          <h1 className="text-xl font-bold text-gray-900">{formatDate(date)}</h1>
          {!isToday && (
            <button
              onClick={() => setDate(todayStr)}
              className="text-xs text-blue-500 hover:underline mt-0.5"
            >
              오늘로 돌아가기
            </button>
          )}
        </div>
        <button
          onClick={() => go(1)}
          className="p-2 rounded-lg hover:bg-black/5 text-gray-500 text-xl leading-none transition-colors"
        >
          ›
        </button>
      </div>

      {plan && plan.dayType !== "normal" && (
        <div className="flex justify-center mb-3">
          <StatusBadge type={plan.dayType} />
        </div>
      )}

      <div className="flex justify-end mb-3">
        <Link
          href={`/day/${date}`}
          className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
        >
          수정
        </Link>
      </div>

      {loading ? (
        <div className="py-8 text-center text-gray-400 text-sm">불러오는 중...</div>
      ) : plan ? (
        <div className="space-y-3">
          {wakeUpTime && (
            <InfoRow label="기상시간" value={wakeUpTime} highlight="purple" />
          )}
          {departureTime && (
            <InfoRow label="출발시간" value={departureTime} highlight="blue" />
          )}
          {plan.workStart && (
            <InfoRow label="출근시간" value={formatTime(plan.workStart)} />
          )}
          {plan.lunchMenu && <InfoRow label="점심" value={plan.lunchMenu} />}
          {plan.dinnerMenu && <InfoRow label="저녁" value={plan.dinnerMenu} />}
          {plan.exerciseTime && (
            <InfoRow label="운동" value={formatTime(plan.exerciseTime)} />
          )}
          {plan.mainEvent && (
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-1">주요 이벤트</p>
              <p className="text-sm text-gray-800 font-medium">★ {plan.mainEvent}</p>
            </div>
          )}
          {plan.memo && (
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-1">메모</p>
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{plan.memo}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-400">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-sm">계획이 아직 없습니다.</p>
          <Link
            href={`/day/${date}`}
            className="mt-3 inline-block text-blue-600 text-sm hover:underline"
          >
            지금 입력하기 →
          </Link>
        </div>
      )}
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: "blue" | "purple";
}) {
  const textColor =
    highlight === "blue"
      ? "text-blue-700 text-base font-semibold"
      : highlight === "purple"
      ? "text-purple-700 text-base font-semibold"
      : "text-gray-800 text-sm font-medium";
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-500 w-16 shrink-0">{label}</span>
      <span className={textColor}>{value}</span>
    </div>
  );
}
