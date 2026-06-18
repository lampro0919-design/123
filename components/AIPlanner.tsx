"use client";

import { useState, useRef } from "react";
import type { DailyPlan } from "@/lib/types";

type ResultPlan = Pick<DailyPlan, "date" | "dayType" | "lunchMenu" | "dinnerMenu" | "workStart" | "mainEvent">;

type Message = {
  role: "user" | "assistant";
  text: string;
  plans?: ResultPlan[];
  image?: string;
};

export default function AIPlanner() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "안녕하세요! 식단표 사진을 올리거나, 일정을 말씀해 주세요.\n예) \"7월 2일 출장\", \"이번주 월~금 8시 출근\"" },
  ]);
  const [input, setInput] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const MAX = 1024;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round(height * MAX / width); width = MAX; }
        else { width = Math.round(width * MAX / height); height = MAX; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      setImagePreview(dataUrl);
      setImageBase64(dataUrl.split(",")[1]);
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  }

  function clearImage() {
    setImagePreview(null);
    setImageBase64(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function send() {
    if (!input.trim() && !imageBase64) return;
    setLoading(true);

    const userMsg: Message = { role: "user", text: input || "사진 분석해줘", image: imagePreview ?? undefined };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);

      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, imageBase64, imageMimeType: imageBase64 ? "image/jpeg" : null }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [...prev, { role: "assistant", text: data.error ?? "오류가 발생했습니다." }]);
      } else {
        setMessages((prev) => [...prev, {
          role: "assistant",
          text: data.message,
          plans: data.plans,
        }]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error && err.name === "AbortError" ? "시간이 초과됐습니다. 다시 시도해 주세요." : "네트워크 오류가 발생했습니다.";
      setMessages((prev) => [...prev, { role: "assistant", text: msg }]);
    } finally {
      setLoading(false);
      clearImage();
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex flex-col h-[70vh] min-h-[400px]">
      {/* 메시지 목록 */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-2">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
              msg.role === "user"
                ? "bg-blue-600 text-white rounded-br-sm"
                : "bg-gray-100 text-gray-800 rounded-bl-sm"
            }`}>
              {msg.image && (
                <img src={msg.image} alt="업로드 이미지" className="rounded-lg mb-2 max-h-40 object-cover" />
              )}
              <p className="whitespace-pre-wrap">{msg.text}</p>
              {msg.plans && msg.plans.length > 0 && (
                <div className="mt-2 space-y-1 border-t border-gray-200 pt-2">
                  {msg.plans.map((p, j) => (
                    <div key={j} className="text-xs bg-white rounded-lg px-2 py-1.5 text-gray-700">
                      <span className="font-semibold text-blue-700">{p.date}</span>
                      {p.workStart && <span className="ml-2">출근 {p.workStart}</span>}
                      {p.lunchMenu && <span className="ml-2">점심 {p.lunchMenu}</span>}
                      {p.dinnerMenu && <span className="ml-2">저녁 {p.dinnerMenu}</span>}
                      {p.mainEvent && <span className="ml-2">★ {p.mainEvent}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-2.5">
              <div className="flex gap-1 items-center h-5">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* 이미지 미리보기 */}
      {imagePreview && (
        <div className="relative inline-block mb-2">
          <img src={imagePreview} alt="미리보기" className="h-20 rounded-lg object-cover border border-gray-200" />
          <button
            onClick={clearImage}
            className="absolute -top-1.5 -right-1.5 bg-gray-700 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center"
          >
            ×
          </button>
        </div>
      )}

      {/* 입력창 */}
      <div className="flex gap-2 mt-2 items-end">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors text-lg"
          title="사진 올리기"
        >
          📷
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="일정을 말씀해 주세요..."
          rows={1}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none"
        />
        <button
          type="button"
          onClick={send}
          disabled={loading || (!input.trim() && !imageBase64)}
          className="shrink-0 w-10 h-10 flex items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
        >
          ↑
        </button>
      </div>
    </div>
  );
}
