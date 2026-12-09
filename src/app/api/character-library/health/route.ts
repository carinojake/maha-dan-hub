import { NextResponse } from "next/server";

const CL_TARGET = process.env.CHARACTER_LIBRARY_URL || "http://127.0.0.1:3101";

export async function GET() {
  try {
    const res = await fetch(`${CL_TARGET}/api/dashboard`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `HTTP ${res.status}` },
        { status: 503 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : String(err) },
      { status: 503 }
    );
  }
}
