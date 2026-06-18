"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

type Settings = {
  quickWorkTimes: string[];
  defaultOffset: number;
  defaultWakeOffset: number;
};

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newTime, setNewTime] = useState("");

  function loadSettings() {
    fetch("/api/settings").then((r) => r.json()).then((d) => setSettings(d.settings));
  }

  useEffect(() => {
    loadSettings();
    // 유저 전환 시 재로드
    const onFocus = () => loadSettings();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function addWorkTime() {
    if (!newTime || !settings) return;
    if (settings.quickWorkTimes.includes(newTime)) return;
    const updated = [...settings.quickWorkTimes, newTime].sort();
    setSettings({ ...settings, quickWorkTimes: updated });
    setNewTime("");
  }

  function removeWorkTime(t: string) {
    if (!settings) return;
    setSettings({ ...settings, quickWorkTimes: settings.quickWorkTimes.filter((x) => x !== t) });
  }

  if (!settings) return <div className="max-w-lg mx-auto px-4 py-6 text-gray-400 text-sm">불러오는 중...</div>;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 pb-24 md:pb-6 space-y-4">
      <h1 className="text-xl font-bold text-gray-900">설정</h1>

      {/* 출근 기본값 */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700">출근 기본값</h2>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 w-24">출발 기준</span>
          <input type="number" value={settings.defaultOffset} min={0} max={180}
            onChange={(e) => setSettings({ ...settings, defaultOffset: parseInt(e.target.value) || 0 })}
            className="w-16 border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-300" />
          <span className="text-sm text-gray-400">분 전</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 w-24">기상 기준</span>
          <input type="number" value={settings.defaultWakeOffset} min={0} max={120}
            onChange={(e) => setSettings({ ...settings, defaultWakeOffset: parseInt(e.target.value) || 0 })}
            className="w-16 border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-300" />
          <span className="text-sm text-gray-400">분 전</span>
        </div>

        <div>
          <p className="text-sm text-gray-600 mb-2">빠른 출근시간</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {settings.quickWorkTimes.map((t) => (
              <span key={t} className="flex items-center gap-1 bg-gray-100 rounded-lg px-2.5 py-1 text-sm text-gray-700">
                {t}
                <button type="button" onClick={() => removeWorkTime(t)}
                  className="text-gray-400 hover:text-red-400 ml-0.5 leading-none">×</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
            <button type="button" onClick={addWorkTime}
              className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
              추가
            </button>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {saved ? "✓ 저장됨" : saving ? "저장 중..." : "기본값 저장"}
        </button>
      </div>

      {/* 로그아웃 */}
      <button onClick={handleLogout} disabled={loggingOut}
        className="w-full bg-red-50 text-red-600 border border-red-200 rounded-xl py-3 text-sm font-medium hover:bg-red-100 transition-colors disabled:opacity-50">
        {loggingOut ? "로그아웃 중..." : "로그아웃"}
      </button>
    </div>
  );
}
