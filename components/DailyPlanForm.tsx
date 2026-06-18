"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { DailyPlan, DailyPlanInput, DayType } from "@/lib/types";
import { DAY_TYPE_LABELS, DAY_TYPE_COLORS } from "@/lib/types";
import { formatDate, calcDepartureTime, calcWakeUpTime, addDays, formatTime } from "@/lib/date";

type Props = {
  date: string;
  initialPlan: DailyPlan | null;
  defaultOffset: number;
  defaultWakeOffset: number;
  quickWorkTimes: string[];
};

const QUICK_EXERCISE_TIMES = ["19:00", "20:00", "21:00"];
const PRESET_DAY_TYPES: DayType[] = ["normal", "business_trip", "important", "holiday"];

function localDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getWeekdayDates(dateStr: string): string[] {
  const d = new Date(dateStr + "T00:00:00");
  const dow = d.getDay();
  const monday = new Date(d);
  monday.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1));
  const dates: string[] = [];
  for (let i = 0; i < 5; i++) {
    const wd = new Date(monday);
    wd.setDate(monday.getDate() + i);
    dates.push(localDateStr(wd));
  }
  return dates;
}

export default function DailyPlanForm({ date, initialPlan, defaultOffset, defaultWakeOffset, quickWorkTimes }: Props) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [dayType, setDayType] = useState<DayType>(initialPlan?.dayType ?? "normal");
  const [customDayType, setCustomDayType] = useState(initialPlan?.customDayType ?? "");
  const [workStart, setWorkStart] = useState(initialPlan?.workStart?.slice(0, 5) ?? "");
  const [commuteOffset, setCommuteOffset] = useState(initialPlan?.commuteOffsetMinutes ?? defaultOffset);
  const [wakeOffset, setWakeOffset] = useState(defaultWakeOffset);
  const [lunchMenu, setLunchMenu] = useState(initialPlan?.lunchMenu ?? "");
  const [dinnerMenu, setDinnerMenu] = useState(initialPlan?.dinnerMenu ?? "");
  const [exerciseTime, setExerciseTime] = useState(initialPlan?.exerciseTime?.slice(0, 5) ?? "");
  const [mainEvent, setMainEvent] = useState(initialPlan?.mainEvent ?? "");
  const [memo, setMemo] = useState(initialPlan?.memo ?? "");

  const departureTime = workStart ? calcDepartureTime(workStart, commuteOffset) : null;
  const wakeUpTime = departureTime ? calcWakeUpTime(departureTime, wakeOffset) : null;

  useEffect(() => {
    if (window.innerWidth >= 768) setIsEditing(true);
  }, []);

  function selectPresetType(t: DayType) {
    setDayType(t);
    setCustomDayType("");
  }

  function handleCustomInput(val: string) {
    const trimmed = val.slice(0, 5);
    setCustomDayType(trimmed);
    if (trimmed) setDayType("personal");
  }

  function buildInput(targetDate: string): DailyPlanInput {
    return {
      date: targetDate,
      dayType,
      customDayType: customDayType || null,
      workStart: workStart || null,
      commuteOffsetMinutes: commuteOffset,
      lunchMenu: lunchMenu || null,
      dinnerMenu: dinnerMenu || null,
      exerciseTime: exerciseTime || null,
      mainEvent: mainEvent || null,
      memo: memo || null,
    };
  }

  async function saveDate(targetDate: string) {
    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildInput(targetDate)),
    });
    if (!res.ok) throw new Error("저장 실패");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await saveDate(date);
      setSaved(true);
      setTimeout(() => router.push("/calendar"), 800);
    } catch {
      setError("저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  async function handleWeekSubmit() {
    setSaving(true);
    setError("");
    try {
      const weekdays = getWeekdayDates(date);
      await Promise.all([
        saveDate(date),
        fetch("/api/plans/commute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dates: weekdays, workStart: workStart || null, commuteOffsetMinutes: commuteOffset }),
        }),
      ]);
      setSaved(true);
      setTimeout(() => router.push("/calendar"), 800);
    } catch {
      setError("저장에 실패했습니다. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  const isCustomActive = !!customDayType;

  // 모바일 브리핑 뷰
  if (!isEditing) {
    const planDayType = initialPlan?.dayType ?? "normal";
    const planDeparture = initialPlan?.workStart ? calcDepartureTime(initialPlan.workStart, initialPlan.commuteOffsetMinutes ?? defaultOffset) : null;
    const planWake = planDeparture ? calcWakeUpTime(planDeparture, defaultWakeOffset) : null;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => router.push(`/day/${addDays(date, -1)}`)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 text-xl leading-none">‹</button>
          <h1 className="text-base font-bold text-gray-900">{formatDate(date)}</h1>
          <button type="button" onClick={() => router.push(`/day/${addDays(date, 1)}`)}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 text-xl leading-none">›</button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
          {/* 날짜 상태 */}
          {(initialPlan?.customDayType || planDayType !== "normal") && (
            <span className={`inline-block text-sm px-3 py-1 rounded-full font-medium ${DAY_TYPE_COLORS[planDayType].badge}`}>
              {initialPlan?.customDayType || DAY_TYPE_LABELS[planDayType]}
            </span>
          )}

          {/* 시간 */}
          {planWake && <p className="text-sm text-purple-500 font-medium">⏰ 기상 {planWake}</p>}
          {planDeparture && <p className="text-sm text-blue-500 font-medium">🚶 출발 {planDeparture} / 출근 {formatTime(initialPlan!.workStart)}</p>}

          {/* 식사 */}
          {initialPlan?.lunchMenu && <p className="text-sm text-gray-600">🍱 점심 {initialPlan.lunchMenu}</p>}
          {initialPlan?.dinnerMenu && <p className="text-sm text-gray-600">🍽 저녁 {initialPlan.dinnerMenu}</p>}

          {/* 운동 */}
          {initialPlan?.exerciseTime && <p className="text-sm text-gray-600">💪 운동 {formatTime(initialPlan.exerciseTime)}</p>}

          {/* 이벤트/메모 */}
          {initialPlan?.mainEvent && <p className="text-sm text-yellow-700 font-medium">★ {initialPlan.mainEvent}</p>}
          {initialPlan?.memo && <p className="text-sm text-gray-500">{initialPlan.memo}</p>}

          {!initialPlan && <p className="text-sm text-gray-300">입력된 일정이 없습니다</p>}
        </div>

        <button type="button" onClick={() => setIsEditing(true)}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-blue-700 transition-colors">
          수정
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 날짜 네비게이션 */}
      <div className="flex items-center justify-between mb-2">
        <button type="button" onClick={() => router.push(`/day/${addDays(date, -1)}`)}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 text-xl leading-none transition-colors">‹</button>
        <h1 className="text-base font-bold text-gray-900 text-center">{formatDate(date)}</h1>
        <button type="button" onClick={() => router.push(`/day/${addDays(date, 1)}`)}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 text-xl leading-none transition-colors">›</button>
      </div>

      {/* 날짜 상태 */}
      <Section title="날짜 상태">
        <div className="flex flex-wrap gap-2">
          {PRESET_DAY_TYPES.map((t) => (
            <button key={t} type="button" onClick={() => selectPresetType(t)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                !isCustomActive && dayType === t ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}>
              {DAY_TYPE_LABELS[t]}
            </button>
          ))}
          <input type="text" value={customDayType} onChange={(e) => handleCustomInput(e.target.value)}
            placeholder="직접입력" maxLength={5}
            className={`w-24 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors text-center focus:outline-none ${
              isCustomActive
                ? "border-blue-500 bg-blue-600 text-white placeholder-blue-200 ring-2 ring-blue-300"
                : "border-gray-200 bg-gray-100 text-gray-600 placeholder-gray-400 hover:bg-gray-200"
            }`} />
        </div>
      </Section>

      {/* 출근시간 */}
      <Section title="출근시간">
        <div className="flex flex-wrap gap-2 mb-2">
          {quickWorkTimes.map((t) => (
            <button key={t} type="button" onClick={() => setWorkStart(t)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                workStart === t ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}>
              {t}
            </button>
          ))}
        </div>
        <input type="time" value={workStart} onChange={(e) => setWorkStart(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />

        {/* 기상/출발 시간 + 이번주 동일입력 */}
        {(wakeUpTime || departureTime) && (
          <div className="mt-2 flex items-center justify-between">
            <div className="space-y-0.5">
              {wakeUpTime && <p className="text-sm text-purple-500 font-medium">⏰ 기상 {wakeUpTime}</p>}
              {departureTime && <p className="text-sm text-blue-500 font-medium">🚶 출발 {departureTime}</p>}
            </div>
            <button type="button" onClick={handleWeekSubmit} disabled={saving}
              className="text-xs px-3 py-1.5 rounded-lg border border-indigo-200 text-indigo-500 hover:bg-indigo-50 disabled:opacity-50 transition-colors shrink-0">
              이번주 동일입력
            </button>
          </div>
        )}

        {/* 출발 기준 + 기상 기준 */}
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400">출발 기준</span>
            <input type="number" value={commuteOffset} onChange={(e) => setCommuteOffset(parseInt(e.target.value) || 40)}
              min={0} max={180}
              className="w-14 border border-gray-200 rounded px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-300" />
            <span className="text-xs text-gray-400">분 전</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-gray-400">기상 기준</span>
            <input type="number" value={wakeOffset} onChange={(e) => setWakeOffset(parseInt(e.target.value) || 30)}
              min={0} max={120}
              className="w-14 border border-gray-200 rounded px-2 py-1 text-xs text-center focus:outline-none focus:ring-1 focus:ring-blue-300" />
            <span className="text-xs text-gray-400">분 전</span>
          </div>
        </div>
      </Section>

      {/* 식사 */}
      <Section title="식사">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-10">점심</span>
            <input type="text" value={lunchMenu} onChange={(e) => setLunchMenu(e.target.value)}
              placeholder="점심 메뉴" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-10">저녁</span>
            <input type="text" value={dinnerMenu} onChange={(e) => setDinnerMenu(e.target.value)}
              placeholder="저녁 메뉴" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
        </div>
      </Section>

      {/* 운동 */}
      <Section title="운동">
        <div className="flex flex-wrap gap-2 mb-2">
          {QUICK_EXERCISE_TIMES.map((t) => (
            <button key={t} type="button" onClick={() => setExerciseTime(t)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                exerciseTime === t ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}>
              {t}
            </button>
          ))}
        </div>
        <input type="time" value={exerciseTime} onChange={(e) => setExerciseTime(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
      </Section>

      {/* 주요 이벤트 */}
      <Section title="주요 이벤트">
        <input type="text" value={mainEvent} onChange={(e) => setMainEvent(e.target.value)}
          placeholder="오늘의 주요 이벤트"
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
      </Section>

      {/* 메모 */}
      <Section title="메모">
        <textarea value={memo} onChange={(e) => setMemo(e.target.value)}
          placeholder="자유 메모" rows={4}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
      </Section>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {saving ? "저장 중..." : "저장"}
        </button>
        <button type="button" onClick={() => router.back()}
          className="px-5 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
          취소
        </button>
      </div>

      {saved && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full text-sm shadow-lg animate-fade-in">
          ✓ 저장되었습니다
        </div>
      )}
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{title}</h3>
      {children}
    </div>
  );
}
