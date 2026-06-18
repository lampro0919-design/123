import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isValidUser, DEFAULT_USER } from "@/lib/users";
import { getSettings, saveSettings } from "@/lib/settingsStorage";

async function getUser() {
  const c = await cookies();
  const v = c.get("current_user")?.value;
  return isValidUser(v) ? v : DEFAULT_USER;
}

export async function GET() {
  const userId = await getUser();
  const settings = await getSettings(userId);
  return NextResponse.json({ settings });
}

export async function POST(request: Request) {
  try {
    const userId = await getUser();
    const body = await request.json();
    const updated = await saveSettings(userId, body);
    return NextResponse.json({ settings: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "저장 실패" }, { status: 500 });
  }
}
