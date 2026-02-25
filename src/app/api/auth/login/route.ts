import { NextRequest, NextResponse } from "next/server";

import { buildSessionCookie, createSession, getUserAuthByEmail, verifyPassword } from "@/lib/auth";
import { isAppRole } from "@/lib/roles";

type LoginBody = {
  email?: string;
  password?: string;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as LoginBody;
  const email = body.email?.trim().toLowerCase();
  const password = body.password?.trim();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  }

  const user = await getUserAuthByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json(
      { error: "Invalid credentials." },
      { status: 401 },
    );
  }

  if (!isAppRole(user.role)) {
    return NextResponse.json(
      { error: "User role is invalid." },
      { status: 500 },
    );
  }

  const { token, expiresAt } = await createSession(user.id);
  const response = NextResponse.json({
    message: "Logged in successfully.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });

  const sessionCookie = buildSessionCookie(token, expiresAt);
  response.cookies.set(sessionCookie.name, sessionCookie.value, sessionCookie.options);
  return response;
}
