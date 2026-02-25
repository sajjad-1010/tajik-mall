import { db } from "@/lib/db";
import { getProductImageById } from "@/lib/product-media";
import { isOrderStatus as isStoredOrderStatus, isPaymentStatus } from "@/lib/roles";
import { createId } from "@/lib/security";
import {
  AppRole,
  DashboardRole,
  DeliveryLocation,
  Order,
  OrderMilestone,
  OrderStatus,
  SessionUser,
} from "@/lib/types";

type OrderRow = {
  id: string;
  status: string;
  payment_status: string;
  total_amount: number;
  customer_id: string;
  vendor_id: string;
  courier_id: string | null;
  preview_product_id: string | null;
  product_names: string | null;
  vendor_name: string | null;
  pickup_label: string | null;
  pickup_line1: string | null;
  pickup_city: string | null;
  pickup_postal_code: string | null;
  pickup_phone: string | null;
  dropoff_label: string | null;
  dropoff_line1: string | null;
  dropoff_city: string | null;
  dropoff_postal_code: string | null;
  dropoff_phone: string | null;
  vendor_handover_confirmed_at: number | null;
  courier_pickup_confirmed_at: number | null;
  courier_dropoff_confirmed_at: number | null;
  customer_received_confirmed_at: number | null;
};

function mapLocation(params: {
  name: string | null;
  line1: string | null;
  city: string | null;
  postalCode: string | null;
  phone: string | null;
  lat?: number | null;
  lng?: number | null;
}): DeliveryLocation | null {
  if (!params.line1 && !params.city && !params.phone) {
    return null;
  }

  return {
    name: params.name?.trim() || "Location",
    line1: params.line1?.trim() || "Address not set",
    city: params.city?.trim() || "-",
    postalCode: params.postalCode?.trim() || "-",
    phone: params.phone?.trim() || "-",
    lat: params.lat ?? null,
    lng: params.lng ?? null,
  };
}

function mapOrder(row: OrderRow): Order {
  const pickupName = row.pickup_label?.trim() || (row.vendor_name ? `${row.vendor_name} Pickup` : "Vendor Pickup");

  return {
    id: row.id,
    productName: row.product_names || "-",
    productImageUrl: getProductImageById(row.preview_product_id),
    customerId: row.customer_id,
    vendorId: row.vendor_id,
    courierId: row.courier_id,
    status: isStoredOrderStatus(row.status) ? row.status : "pending",
    paymentStatus: isPaymentStatus(row.payment_status) ? row.payment_status : "pending",
    amount: row.total_amount,
    pickupLocation: mapLocation({
      name: pickupName,
      line1: row.pickup_line1,
      city: row.pickup_city,
      postalCode: row.pickup_postal_code,
      phone: row.pickup_phone,
      lat: null,
      lng: null,
    }),
    dropoffLocation: mapLocation({
      name: row.dropoff_label || "Customer Address",
      line1: row.dropoff_line1,
      city: row.dropoff_city,
      postalCode: row.dropoff_postal_code,
      phone: row.dropoff_phone,
      lat: null,
      lng: null,
    }),
    confirmations: {
      vendorHandoverConfirmedAt: row.vendor_handover_confirmed_at,
      courierPickupConfirmedAt: row.courier_pickup_confirmed_at,
      courierDropoffConfirmedAt: row.courier_dropoff_confirmed_at,
      customerReceivedConfirmedAt: row.customer_received_confirmed_at,
    },
  };
}

function baseOrderSelect(whereClause = "") {
  return `
    SELECT
      o.id,
      o.status,
      o.payment_status,
      o.total_amount,
      o.customer_id,
      o.vendor_id,
      o.courier_id,
      v.name as vendor_name,
      va.label as pickup_label,
      va.line1 as pickup_line1,
      va.city as pickup_city,
      va.postal_code as pickup_postal_code,
      va.phone as pickup_phone,
      sa.label as dropoff_label,
      sa.line1 as dropoff_line1,
      sa.city as dropoff_city,
      sa.postal_code as dropoff_postal_code,
      sa.phone as dropoff_phone,
      o.vendor_handover_confirmed_at,
      o.courier_pickup_confirmed_at,
      o.courier_dropoff_confirmed_at,
      o.customer_received_confirmed_at,
      MIN(p.id) as preview_product_id,
      COALESCE(GROUP_CONCAT(p.title, ', '), '') AS product_names
    FROM orders o
    LEFT JOIN users v ON v.id = o.vendor_id
    LEFT JOIN addresses sa ON sa.id = o.shipping_address_id
    LEFT JOIN addresses va
      ON va.id = (
        SELECT a.id
        FROM addresses a
        WHERE a.user_id = o.vendor_id
        ORDER BY a.created_at ASC
        LIMIT 1
      )
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
    ${whereClause}
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `;
}

export async function getOrdersForRole(role: DashboardRole, user: SessionUser) {
  let rows: OrderRow[];

  if (user.role === "admin") {
    rows = db.prepare(baseOrderSelect()).all() as OrderRow[];
    return rows.map(mapOrder);
  }

  if (role === "customer") {
    rows = db
      .prepare(baseOrderSelect("WHERE o.customer_id = ?"))
      .all(user.id) as OrderRow[];
    return rows.map(mapOrder);
  }

  if (role === "vendor") {
    rows = db
      .prepare(baseOrderSelect("WHERE o.vendor_id = ?"))
      .all(user.id) as OrderRow[];
    return rows.map(mapOrder);
  }

  rows = db
    .prepare(baseOrderSelect("WHERE o.courier_id = ?"))
    .all(user.id) as OrderRow[];
  return rows.map(mapOrder);
}

const ROLE_TO_ALLOWED_STATUSES: Record<AppRole, OrderStatus[]> = {
  admin: ["pending", "accepted", "packed", "out_for_delivery", "delivered"],
  customer: [],
  vendor: ["accepted", "packed"],
  courier: [],
};

const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["accepted"],
  accepted: ["packed"],
  packed: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
};

export function canRoleUpdateStatus(role: AppRole, status: OrderStatus) {
  return ROLE_TO_ALLOWED_STATUSES[role].includes(status);
}

export function isValidStatusTransition(current: OrderStatus, next: OrderStatus) {
  return STATUS_TRANSITIONS[current].includes(next);
}

function canActorUpdateOrder(actor: SessionUser, order: OrderRow) {
  if (actor.role === "admin") {
    return true;
  }

  if (actor.role === "vendor") {
    return order.vendor_id === actor.id;
  }

  if (actor.role === "courier") {
    return order.courier_id === actor.id;
  }

  return false;
}

export async function updateOrderStatus(params: {
  orderId: string;
  actor: SessionUser;
  nextStatus: OrderStatus;
}) {
  const row = db
    .prepare(
      `SELECT id, status, payment_status, total_amount, customer_id, vendor_id, courier_id, null as preview_product_id, '' as product_names
              , null as vendor_name
              , null as pickup_label
              , null as pickup_line1
              , null as pickup_city
              , null as pickup_postal_code
              , null as pickup_phone
              , null as dropoff_label
              , null as dropoff_line1
              , null as dropoff_city
              , null as dropoff_postal_code
              , null as dropoff_phone
              , vendor_handover_confirmed_at
              , courier_pickup_confirmed_at
              , courier_dropoff_confirmed_at
              , customer_received_confirmed_at
       FROM orders
       WHERE id = ?`,
    )
    .get(params.orderId) as OrderRow | undefined;

  if (!row) {
    return { type: "not_found" as const };
  }

  if (!canActorUpdateOrder(params.actor, row)) {
    return { type: "forbidden" as const };
  }

  const currentStatus = isStoredOrderStatus(row.status) ? row.status : "pending";
  if (params.actor.role !== "admin" && !canRoleUpdateStatus(params.actor.role, params.nextStatus)) {
    return { type: "forbidden" as const };
  }

  if (params.actor.role !== "admin" && !isValidStatusTransition(currentStatus, params.nextStatus)) {
    return { type: "invalid_transition" as const, currentStatus };
  }

  const now = Date.now();

  db.exec("BEGIN");
  try {
    db.prepare(
      `UPDATE orders
       SET status = ?,
           vendor_handover_confirmed_at = CASE WHEN ? = 'packed' THEN NULL ELSE vendor_handover_confirmed_at END,
           courier_pickup_confirmed_at = CASE WHEN ? = 'packed' THEN NULL ELSE courier_pickup_confirmed_at END,
           courier_dropoff_confirmed_at = CASE WHEN ? = 'packed' THEN NULL ELSE courier_dropoff_confirmed_at END,
           customer_received_confirmed_at = CASE WHEN ? = 'packed' THEN NULL ELSE customer_received_confirmed_at END,
           updated_at = ?
       WHERE id = ?`,
    ).run(
      params.nextStatus,
      params.nextStatus,
      params.nextStatus,
      params.nextStatus,
      params.nextStatus,
      now,
      params.orderId,
    );

    db.prepare(
      `INSERT INTO order_events (id, order_id, actor_id, action, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      createId("evt"),
      params.orderId,
      params.actor.id,
      "STATUS_UPDATED",
      `${currentStatus} -> ${params.nextStatus}`,
      now,
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  const updatedRow = db
    .prepare(baseOrderSelect("WHERE o.id = ?"))
    .get(params.orderId) as OrderRow | undefined;

  if (!updatedRow) {
    return { type: "not_found" as const };
  }

  return {
    type: "ok" as const,
    order: mapOrder(updatedRow),
    previousStatus: currentStatus,
    nextStatus: params.nextStatus,
  };
}

type ConfirmationRow = {
  id: string;
  status: string;
  customer_id: string;
  vendor_id: string;
  courier_id: string | null;
  vendor_handover_confirmed_at: number | null;
  courier_pickup_confirmed_at: number | null;
  courier_dropoff_confirmed_at: number | null;
  customer_received_confirmed_at: number | null;
};

const MILESTONE_TO_COLUMN = {
  vendor_handover: "vendor_handover_confirmed_at",
  courier_pickup: "courier_pickup_confirmed_at",
  courier_dropoff: "courier_dropoff_confirmed_at",
  customer_received: "customer_received_confirmed_at",
} as const;

export function isOrderMilestone(value: string): value is OrderMilestone {
  return value in MILESTONE_TO_COLUMN;
}

function canActorConfirmMilestone(actor: SessionUser, order: ConfirmationRow, milestone: OrderMilestone) {
  if (actor.role === "admin") {
    return true;
  }

  if (milestone === "vendor_handover") {
    return actor.role === "vendor" && order.vendor_id === actor.id;
  }

  if (milestone === "customer_received") {
    return actor.role === "customer" && order.customer_id === actor.id;
  }

  if (milestone === "courier_pickup" || milestone === "courier_dropoff") {
    return actor.role === "courier" && order.courier_id === actor.id;
  }

  return false;
}

function isMilestoneAllowedForStatus(status: OrderStatus, milestone: OrderMilestone) {
  if (milestone === "vendor_handover" || milestone === "courier_pickup") {
    return status === "packed" || status === "out_for_delivery";
  }
  return status === "out_for_delivery" || status === "delivered";
}

function resolveStatusByConfirmations(row: ConfirmationRow, fallbackStatus: OrderStatus) {
  if (row.courier_dropoff_confirmed_at && row.customer_received_confirmed_at) {
    return "delivered" as const;
  }

  if (row.vendor_handover_confirmed_at && row.courier_pickup_confirmed_at) {
    return "out_for_delivery" as const;
  }

  return fallbackStatus;
}

export async function confirmOrderMilestone(params: {
  orderId: string;
  actor: SessionUser;
  milestone: OrderMilestone;
}) {
  const row = db
    .prepare(
      `SELECT
        id,
        status,
        customer_id,
        vendor_id,
        courier_id,
        vendor_handover_confirmed_at,
        courier_pickup_confirmed_at,
        courier_dropoff_confirmed_at,
        customer_received_confirmed_at
       FROM orders
       WHERE id = ?`,
    )
    .get(params.orderId) as ConfirmationRow | undefined;

  if (!row) {
    return { type: "not_found" as const };
  }

  const currentStatus = isStoredOrderStatus(row.status) ? row.status : "pending";
  if (!isMilestoneAllowedForStatus(currentStatus, params.milestone)) {
    return { type: "invalid_state" as const, currentStatus };
  }

  if (!canActorConfirmMilestone(params.actor, row, params.milestone)) {
    return { type: "forbidden" as const };
  }

  const column = MILESTONE_TO_COLUMN[params.milestone];
  const alreadyConfirmedAt = row[column];
  const now = Date.now();

  db.exec("BEGIN");
  try {
    if (!alreadyConfirmedAt) {
      db.prepare(
        `UPDATE orders
         SET ${column} = ?, updated_at = ?
         WHERE id = ?`,
      ).run(now, now, params.orderId);
    }

    const freshRow = db
      .prepare(
        `SELECT
          id,
          status,
          customer_id,
          vendor_id,
          courier_id,
          vendor_handover_confirmed_at,
          courier_pickup_confirmed_at,
          courier_dropoff_confirmed_at,
          customer_received_confirmed_at
         FROM orders
         WHERE id = ?`,
      )
      .get(params.orderId) as ConfirmationRow;

    const current = isStoredOrderStatus(freshRow.status) ? freshRow.status : "pending";
    const nextStatus = resolveStatusByConfirmations(freshRow, current);

    if (nextStatus !== current) {
      db.prepare(
        `UPDATE orders
         SET status = ?, updated_at = ?
         WHERE id = ?`,
      ).run(nextStatus, now, params.orderId);
    }

    db.prepare(
      `INSERT INTO order_events (id, order_id, actor_id, action, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      createId("evt"),
      params.orderId,
      params.actor.id,
      "MILESTONE_CONFIRMED",
      params.milestone,
      now,
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  const updatedRow = db
    .prepare(baseOrderSelect("WHERE o.id = ?"))
    .get(params.orderId) as OrderRow | undefined;

  if (!updatedRow) {
    return { type: "not_found" as const };
  }

  return { type: "ok" as const, order: mapOrder(updatedRow), milestone: params.milestone };
}

export const VALID_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "accepted",
  "packed",
  "out_for_delivery",
  "delivered",
];

export function isOrderStatus(value: string): value is OrderStatus {
  return VALID_ORDER_STATUSES.includes(value as OrderStatus);
}
