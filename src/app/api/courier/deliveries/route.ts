import { NextRequest, NextResponse } from "next/server";

import { getCourierOrders } from "@/lib/mock-data";
import { getUserIdFromRequest, hasRole } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  if (!hasRole(request, "courier")) {
    return NextResponse.json(
      { error: "Forbidden. Provide x-role=courier header." },
      { status: 403 },
    );
  }

  const userId = getUserIdFromRequest(request, "courier");
  return NextResponse.json({
    role: "courier",
    userId,
    items: getCourierOrders(userId),
  });
}
