import { NextResponse } from "next/server";
import { clearSession, setSession } from "@/lib/session";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.token !== "string" || body.token.length < 32 || body.token.length > 256) {
    return NextResponse.json({ error: "Invalid session token" }, { status: 400 });
  }
  await setSession(body.token);
  return NextResponse.json({ success: true });
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ success: true });
}
