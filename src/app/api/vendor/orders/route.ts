import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getOrdersForRole } from "@/lib/orders";
import { canAccessDashboard } from "@/lib/roles";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessDashboard(user.role, "vendor")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const items = await getOrdersForRole("vendor", user);
  return NextResponse.json({
    role: "vendor",
    userId: user.id,
    actorRole: user.role,
    items,
  });
}
