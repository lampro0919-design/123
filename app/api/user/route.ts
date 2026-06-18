import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { USER_COOKIE, DEFAULT_USER, isValidUser } from "@/lib/users";

export async function GET() {
  const cookieStore = await cookies();
  const user = cookieStore.get(USER_COOKIE)?.value ?? DEFAULT_USER;
  return NextResponse.json({ user });
}

export async function POST(request: Request) {
  const { user } = await request.json();
  if (!isValidUser(user)) {
    return NextResponse.json({ error: "Invalid user" }, { status: 400 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE, user, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}
