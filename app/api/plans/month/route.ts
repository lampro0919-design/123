import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getMonthPlans } from "@/lib/storage";
import { isValidUser, DEFAULT_USER } from "@/lib/users";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const year = parseInt(searchParams.get("year") || "0");
  const month = parseInt(searchParams.get("month") || "0");
  if (!year || !month) return NextResponse.json({ error: "year, month required" }, { status: 400 });
  try {
    const c = await cookies();
    const v = c.get("current_user")?.value;
    const userId = isValidUser(v) ? v : DEFAULT_USER;
    const plans = await getMonthPlans(userId, year, month);
    return NextResponse.json({ plans });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "조회 실패" }, { status: 500 });
  }
}
