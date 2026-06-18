"use client";

import { useState, useEffect } from "react";
import type { DDay } from "@/lib/types";
import { DDAY_COLORS } from "@/lib/types";
import { getTodayString, calcDDayDiff, formatDDayLabel } from "@/lib/date";

export default function DDayManager() {
  const [ddays, setDDays] = useState<DDay[]>([]);
  const [name, setName] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [color, setColor] = useState<string>(DDAY_COLORS[0].id);
  const [saving, setSaving] = useState(false);
  const today = getTodayString();

  async function fetchDDays() {
    const res = await fetch("/api/ddays");
    const data = await res.json();
    setDDays(data.ddays ?? []);
  }

  useEffect(() => { fetchDDays(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !targetDate) return;
    setSaving(true);
    try {
      await fetch("/api/ddays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), targetDate, color }),
      });
      setName("");
      setTargetDate("");
      await fetchDDays();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/ddays/${id}`, { method: "DELETE" });
    await fetchDDays();
  }

  return (
    <div className="space-y-6">
      {/* 추가 폼 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">새 D-day 추가</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름 (예: 생일, 여행, 마감)"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />
          {/* 색상 선택 */}
          <div>
            <p className="text-xs text-gray-500 mb-2">색상</p>
            <div className="flex gap-2">
              {DDAY_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColor(c.id)}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    color === c.id ? "ring-2 ring-offset-2 ring-gray-300 scale-110" : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: {
                    red: "#fca5a5", blue: "#93c5fd", green: "#6ee7b7",
                    yellow: "#fde68a", purple: "#c4b5fd", orange: "#fed7aa"
                  }[c.id] }}
                />
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={saving || !name.trim() || !targetDate}
            className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {saving ? "추가 중..." : "추가"}
          </button>
        </form>
      </div>

      {/* D-day 목록 */}
      {ddays.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p className="text-3xl mb-2">🎯</p>
          <p className="text-sm">D-day가 없습니다.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ddays.map((d) => {
            const diff = calcDDayDiff(d.targetDate, today);
            const colorDef = DDAY_COLORS.find((c) => c.id === d.color) ?? DDAY_COLORS[0];
            const isPast = diff < 0;
            return (
              <div
                key={d.id}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${colorDef.bg} ${colorDef.border}`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: {
                    red: "#fca5a5", blue: "#93c5fd", green: "#6ee7b7",
                    yellow: "#fde68a", purple: "#c4b5fd", orange: "#fed7aa"
                  }[colorDef.id] ?? "#d1d5db" }} />
                  <div>
                    <p className={`text-sm font-semibold ${colorDef.text}`}>{d.name}</p>
                    <p className="text-xs text-gray-500">{d.targetDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-lg font-bold ${isPast ? "text-gray-400" : colorDef.text}`}>
                    {formatDDayLabel(diff)}
                  </span>
                  <button
                    onClick={() => handleDelete(d.id)}
                    className="text-gray-300 hover:text-red-400 transition-colors text-lg leading-none"
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
