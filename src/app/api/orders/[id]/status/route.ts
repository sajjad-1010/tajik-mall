import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { isOrderStatus, updateOrderStatus } from "@/lib/orders";

type Body = {
  status?: string;
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as Body;
  if (!body.status || !isOrderStatus(body.status)) {
    return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
  }

  const result = await updateOrderStatus({
    orderId: id,
    actor: user,
    nextStatus: body.status,
  });

  if (result.type === "not_found") {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (result.type === "forbidden") {
    return NextResponse.json(
      { error: "You are not allowed to set this status." },
      { status: 403 },
    );
  }

  if (result.type === "invalid_transition") {
    return NextResponse.json(
      {
        error: `Invalid status transition from ${result.currentStatus} to ${body.status}.`,
      },
      { status: 400 },
    );
  }

  return NextResponse.json({
    message: "Order status updated.",
    previousStatus: result.previousStatus,
    nextStatus: result.nextStatus,
    item: result.order,
  });
}
