import { NextRequest, NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { confirmOrderMilestone, isOrderMilestone } from "@/lib/orders";

type Body = {
  milestone?: string;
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
  if (!body.milestone || !isOrderMilestone(body.milestone)) {
    return NextResponse.json({ error: "Invalid milestone." }, { status: 400 });
  }

  const result = await confirmOrderMilestone({
    orderId: id,
    actor: user,
    milestone: body.milestone,
  });

  if (result.type === "not_found") {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (result.type === "forbidden") {
    return NextResponse.json({ error: "You are not allowed to confirm this step." }, { status: 403 });
  }

  if (result.type === "invalid_state") {
    return NextResponse.json(
      { error: `Cannot confirm this step in '${result.currentStatus}' status.` },
      { status: 400 },
    );
  }

  return NextResponse.json({
    message: "Milestone confirmed.",
    milestone: result.milestone,
    item: result.order,
  });
}
