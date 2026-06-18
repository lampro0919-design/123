import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getPlan, savePlan } from "@/lib/storage";
import { isValidUser, DEFAULT_USER } from "@/lib/users";
import type { DailyPlanInput } from "@/lib/types";

async function getUser() {
  const c = await cookies();
  const v = c.get("current_user")?.value;
  return isValidUser(v) ? v : DEFAULT_USER;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date) return NextResponse.json({ error: "date required" }, { status: 400 });
  try {
    const plan = await getPlan(await getUser(), date);
    return NextResponse.json({ plan });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "조회 실패" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as DailyPlanInput;
    const plan = await savePlan(await getUser(), body);
    return NextResponse.json({ plan });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}
