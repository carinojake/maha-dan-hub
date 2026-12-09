import { NextResponse } from "next/server";
import { buildMasterExportPayload } from "@/lib/sync";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  try {
    const payload = await buildMasterExportPayload();
    return NextResponse.json(payload, { headers: CORS_HEADERS });
  } catch (err) {
    return NextResponse.json(
      { error: "Database unavailable", detail: String(err) },
      { status: 503, headers: CORS_HEADERS }
    );
  }
}
