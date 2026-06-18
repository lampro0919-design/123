"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { UserId } from "@/lib/users";

export default function UserSwitcher() {
  const [current, setCurrent] = useState<UserId>("웅덩");
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)current_user=([^;]*)/);
    if (match) setCurrent(decodeURIComponent(match[1]) as UserId);
  }, []);

  function switchTo(user: UserId) {
    if (user === current) return;
    // 클라이언트에서 즉시 설정 → 대기 없음
    document.cookie = `current_user=${encodeURIComponent(user)}; path=/; max-age=${60 * 60 * 24 * 365}`;
    setCurrent(user);
    // 서버 동기화는 백그라운드
    fetch("/api/user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user }),
    });
    // 설정 페이지는 client에서 직접 재요청, 나머지는 refresh
    if (pathname === "/settings") {
      window.dispatchEvent(new Event("focus"));
    }
    router.refresh();
  }

  const users: UserId[] = current === "웅덩" ? ["웅덩", "문도"] : ["문도", "웅덩"];

  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
      {users.map((user) => (
        <button
          key={user}
          onClick={() => switchTo(user)}
          className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
            current === user
              ? "bg-white shadow-sm text-gray-900"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {user}
        </button>
      ))}
    </div>
  );
}
