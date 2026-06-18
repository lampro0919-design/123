import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { updateCommute } from "@/lib/storage";
import { isValidUser, DEFAULT_USER } from "@/lib/users";

export async function POST(request: Request) {
  try {
    const { dates, workStart, commuteOffsetMinutes } = await request.json();
    const c = await cookies();
    const v = c.get("current_user")?.value;
    const userId = isValidUser(v) ? v : DEFAULT_USER;
    await updateCommute(userId, dates, workStart ?? null, commuteOffsetMinutes ?? 40);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}
