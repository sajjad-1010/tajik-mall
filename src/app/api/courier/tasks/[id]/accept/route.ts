import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { canAccessDashboard } from "@/lib/roles";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessDashboard(user.role, "courier")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  await params;

  return NextResponse.json(
    { error: "Manual courier accept is disabled. Orders are auto-assigned." },
    { status: 410 },
  );
}
