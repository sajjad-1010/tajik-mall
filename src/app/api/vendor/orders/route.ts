import { NextRequest, NextResponse } from "next/server";

import { getVendorOrders } from "@/lib/mock-data";
import { getUserIdFromRequest, hasRole } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  if (!hasRole(request, "vendor")) {
    return NextResponse.json(
      { error: "Forbidden. Provide x-role=vendor header." },
      { status: 403 },
    );
  }

  const userId = getUserIdFromRequest(request, "vendor");
  return NextResponse.json({
    role: "vendor",
    userId,
    items: getVendorOrders(userId),
  });
}
