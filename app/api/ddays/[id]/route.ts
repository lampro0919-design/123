import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { deleteDDay } from "@/lib/storage";
import { isValidUser, DEFAULT_USER } from "@/lib/users";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const c = await cookies();
    const v = c.get("current_user")?.value;
    const userId = isValidUser(v) ? v : DEFAULT_USER;
    await deleteDDay(userId, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "삭제 실패" }, { status: 500 });
  }
}
