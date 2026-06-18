"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import UserSwitcher from "./UserSwitcher";

export default function Header() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="hidden md:flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <UserSwitcher />
        <Link href="/" className="font-bold text-lg tracking-tight text-gray-900">
          오늘 플래너
        </Link>
      </div>
      <nav className="flex items-center gap-6 text-sm">
        <Link href="/calendar" className="text-gray-600 hover:text-blue-600 transition-colors">달력</Link>
        <Link href="/today" className="text-gray-600 hover:text-blue-600 transition-colors">오늘</Link>
        <Link href="/dday" className="text-gray-600 hover:text-blue-600 transition-colors">D-day</Link>
        <Link href="/settings" className="text-gray-600 hover:text-blue-600 transition-colors">설정</Link>
        <button
          onClick={handleLogout}
          className="text-gray-400 hover:text-red-500 transition-colors"
        >
          로그아웃
        </button>
      </nav>
    </header>
  );
}
