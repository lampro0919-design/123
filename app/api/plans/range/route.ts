import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isValidUser, DEFAULT_USER } from "@/lib/users";
import type { DayType } from "@/lib/types";
import { getDatesBetween } from "@/lib/date";
import { savePlan, getPlan } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { startDate: string; endDate: string; dayType: DayType; customDayType?: string | null };
    const { startDate, endDate, dayType, customDayType } = body;
    if (!startDate || !endDate || !dayType) {
      return NextResponse.json({ error: "startDate, endDate, dayType 필요" }, { status: 400 });
    }
    const c = await cookies();
    const v = c.get("current_user")?.value;
    const userId = isValidUser(v) ? v : DEFAULT_USER;

    const dates = getDatesBetween(startDate, endDate);
    await Promise.all(dates.map(async (date) => {
      const existing = await getPlan(userId, date);
      return savePlan(userId, {
        date,
        dayType,
        customDayType: customDayType ?? null,
        workStart: existing?.workStart ?? null,
        commuteOffsetMinutes: existing?.commuteOffsetMinutes ?? 40,
        lunchMenu: existing?.lunchMenu ?? null,
        dinnerMenu: existing?.dinnerMenu ?? null,
        exerciseTime: existing?.exerciseTime ?? null,
        mainEvent: existing?.mainEvent ?? null,
        memo: existing?.memo ?? null,
      });
    }));

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}
