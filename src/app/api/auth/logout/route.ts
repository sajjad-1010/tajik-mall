import { NextRequest, NextResponse } from "next/server";

import { buildExpiredSessionCookie, deleteSessionByToken, getSessionTokenFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const token = getSessionTokenFromRequest(request);
  if (token) {
    await deleteSessionByToken(token);
  }

  const response = NextResponse.json({
    message: "Logged out successfully.",
  });

  const expiredCookie = buildExpiredSessionCookie();
  response.cookies.set(expiredCookie.name, expiredCookie.value, expiredCookie.options);
  return response;
}
