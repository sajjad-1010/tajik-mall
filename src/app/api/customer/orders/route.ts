import { NextRequest, NextResponse } from "next/server";

import { getCustomerOrders } from "@/lib/mock-data";
import { getUserIdFromRequest, hasRole } from "@/lib/rbac";

export async function GET(request: NextRequest) {
  if (!hasRole(request, "customer")) {
    return NextResponse.json(
      { error: "Forbidden. Provide x-role=customer header." },
      { status: 403 },
    );
  }

  const userId = getUserIdFromRequest(request, "customer");
  return NextResponse.json({
    role: "customer",
    userId,
    items: getCustomerOrders(userId),
  });
}
