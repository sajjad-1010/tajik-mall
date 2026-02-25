import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { allowedDashboardsForRole } from "@/lib/roles";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user,
    dashboards: allowedDashboardsForRole(user.role),
  });
}
