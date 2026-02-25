import { cookies } from "next/headers";
import { NextRequest } from "next/server";

import { db } from "@/lib/db";
import { isAppRole } from "@/lib/roles";
import { createSessionToken, hashPassword } from "@/lib/security";
import { AppRole, SessionUser } from "@/lib/types";

export const SESSION_COOKIE_NAME = "tajik_mall_session";
const SESSION_DURATION_DAYS = 7;

type UserAuthRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  password_hash: string;
};

type SessionJoinRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  expires_at: number;
};

export function verifyPassword(password: string, passwordHash: string) {
  return hashPassword(password) === passwordHash;
}

export function buildSessionCookie(sessionToken: string, expiresAt: Date) {
  return {
    name: SESSION_COOKIE_NAME,
    value: sessionToken,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    },
  };
}

export function buildExpiredSessionCookie() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    },
  };
}

export async function createSession(userId: string) {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);
  const token = createSessionToken();

  db.prepare(
    `INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`,
  ).run(token, userId, expiresAt.getTime(), Date.now());

  return { token, expiresAt };
}

export async function deleteSessionByToken(token: string) {
  db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

function toSessionUser(row: SessionJoinRow): SessionUser | null {
  if (!isAppRole(row.role)) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as AppRole,
  };
}

export async function getUserAuthByEmail(email: string) {
  const row = db
    .prepare(
      `SELECT id, name, email, role, password_hash
       FROM users
       WHERE email = ?`,
    )
    .get(email) as UserAuthRow | undefined;

  return row ?? null;
}

export async function getSessionUserByToken(token: string | null) {
  if (!token) {
    return null;
  }

  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`,
    )
    .get(token) as SessionJoinRow | undefined;

  if (!row) {
    return null;
  }

  if (row.expires_at < Date.now()) {
    await deleteSessionByToken(token);
    return null;
  }

  return toSessionUser(row);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
  return getSessionUserByToken(token);
}

export function getSessionTokenFromRequest(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE_NAME)?.value ?? null;
}
