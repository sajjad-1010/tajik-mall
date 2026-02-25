import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getCourierTaskBoard } from "@/lib/courier-tasks";
import { canAccessDashboard } from "@/lib/roles";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessDashboard(user.role, "courier")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const board = await getCourierTaskBoard(user);
  return NextResponse.json({
    role: "courier",
    actorRole: user.role,
    userId: user.id,
    baseLocation: board.baseLocation,
    suggested: board.suggested,
    myTasks: board.myTasks,
  });
}
