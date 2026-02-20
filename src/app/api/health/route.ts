import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "kala-tech-api",
    timestamp: new Date().toISOString(),
  });
}
