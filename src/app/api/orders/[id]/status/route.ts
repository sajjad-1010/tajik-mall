import { NextRequest, NextResponse } from "next/server";

import { updateOrderStatus } from "@/lib/mock-data";
import { getRoleFromRequest } from "@/lib/rbac";
import { OrderStatus } from "@/lib/types";

const validStatuses: OrderStatus[] = [
  "pending",
  "accepted",
  "packed",
  "out_for_delivery",
  "delivered",
];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const role = getRoleFromRequest(request);
  if (role === "guest") {
    return NextResponse.json(
      { error: "Forbidden. Provide one of x-role=customer|vendor|courier headers." },
      { status: 403 },
    );
  }

  const { id } = await params;
  const body = (await request.json()) as { status?: OrderStatus };
  if (!body.status || !validStatuses.includes(body.status)) {
    return NextResponse.json(
      { error: "Invalid status value." },
      { status: 400 },
    );
  }

  const updatedOrder = updateOrderStatus(id, body.status);
  if (!updatedOrder) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({
    message: "Order status updated.",
    updatedBy: role,
    item: updatedOrder,
  });
}
