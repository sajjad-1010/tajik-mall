import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export async function GET() {
  const users = Number((db.prepare(`SELECT COUNT(*) as count FROM users`).get() as { count: number }).count);
  const orders = Number((db.prepare(`SELECT COUNT(*) as count FROM orders`).get() as { count: number }).count);
  const products = Number((db.prepare(`SELECT COUNT(*) as count FROM products`).get() as { count: number }).count);

  return NextResponse.json({
    status: "ok",
    service: "tajik-mall-api",
    db: "sqlite",
    counters: { users, orders, products },
    timestamp: new Date().toISOString(),
  });
}
