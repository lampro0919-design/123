import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAllDDays, addDDay } from "@/lib/storage";
import { isValidUser, DEFAULT_USER } from "@/lib/users";

export async function GET() {
  try {
    const c = await cookies();
    const v = c.get("current_user")?.value;
    const userId = isValidUser(v) ? v : DEFAULT_USER;
    const ddays = await getAllDDays(userId);
    return NextResponse.json({ ddays });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "조회 실패" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, targetDate, color } = await request.json();
    if (!name || !targetDate || !color) {
      return NextResponse.json({ error: "name, targetDate, color 필요" }, { status: 400 });
    }
    const c = await cookies();
    const v = c.get("current_user")?.value;
    const userId = isValidUser(v) ? v : DEFAULT_USER;
    const item = await addDDay(userId, { name, targetDate, color });
    return NextResponse.json({ dday: item });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}
