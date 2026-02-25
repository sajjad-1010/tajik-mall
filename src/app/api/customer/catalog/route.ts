import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getCustomerCatalog } from "@/lib/customer-catalog";
import { canAccessDashboard } from "@/lib/roles";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessDashboard(user.role, "customer")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const customerId = user.role === "admin" ? "usr_customer_1" : user.id;
  const data = await getCustomerCatalog(customerId);
  return NextResponse.json({
    role: "customer",
    userId: user.id,
    actorRole: user.role,
    customerId,
    products: data.products,
    addresses: data.addresses,
  });
}
