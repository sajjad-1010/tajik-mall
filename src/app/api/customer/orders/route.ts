import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { createCustomerOrder } from "@/lib/customer-catalog";
import { canAccessDashboard } from "@/lib/roles";
import { getOrdersForRole } from "@/lib/orders";
import { CreateOrderItemInput, PaymentStatus } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessDashboard(user.role, "customer")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const customerContext =
    user.role === "admin" ? { ...user, id: "usr_customer_1", role: "customer" as const } : user;
  const items = await getOrdersForRole("customer", customerContext);
  return NextResponse.json({
    role: "customer",
    userId: user.id,
    actorRole: user.role,
    customerId: customerContext.id,
    items,
  });
}

type CreateOrderBody = {
  addressId?: string;
  paymentStatus?: PaymentStatus;
  items?: CreateOrderItemInput[];
};

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (user.role !== "customer" && user.role !== "admin") {
    return NextResponse.json(
      { error: "Only customer or admin users can create orders in this flow." },
      { status: 403 },
    );
  }

  const body = (await request.json()) as CreateOrderBody;
  if (!body.addressId || !body.items || !body.paymentStatus) {
    return NextResponse.json({ error: "addressId, items and paymentStatus are required." }, { status: 400 });
  }

  const result = await createCustomerOrder({
    customerId: user.role === "admin" ? "usr_customer_1" : user.id,
    addressId: body.addressId,
    paymentStatus: body.paymentStatus,
    items: body.items,
  });

  if (result.type === "ok") {
    return NextResponse.json({
      message: "Order created successfully.",
      item: result.order,
    });
  }

  if (result.type === "payment_failed") {
    return NextResponse.json({ error: result.message }, { status: 402 });
  }

  return NextResponse.json({ error: result.message }, { status: 400 });
}
