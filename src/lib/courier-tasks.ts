import { db } from "@/lib/db";
import {
  buildMapsDirectionUrl,
  ensureAddressCoordinates,
  getRouteEstimate,
  toCoordinates,
} from "@/lib/maps";
import { getProductImageById } from "@/lib/product-media";
import { isOrderStatus, isPaymentStatus } from "@/lib/roles";
import { AppRole, DeliveryLocation, Order, SessionUser } from "@/lib/types";

type CourierTaskStage = "pickup" | "deliver" | "completed";
type Proximity = "near" | "medium" | "far" | "unknown";

export type CourierTaskItem = Order & {
  stage: CourierTaskStage;
  distanceKm: number | null;
  proximity: Proximity;
  etaToPickupMin: number | null;
  totalEtaMin: number | null;
  pickupRouteUrl: string | null;
  dropoffRouteUrl: string | null;
};

type CourierBaseRow = {
  id: string;
  label: string;
  line1: string;
  city: string;
  postal_code: string;
  phone: string;
  lat: number | null;
  lng: number | null;
};

type CourierTaskRow = {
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
  pickup_address_id: string | null;
  pickup_lat: number | null;
  pickup_lng: number | null;
  dropoff_label: string | null;
  dropoff_line1: string | null;
  dropoff_city: string | null;
  dropoff_postal_code: string | null;
  dropoff_phone: string | null;
  dropoff_address_id: string | null;
  dropoff_lat: number | null;
  dropoff_lng: number | null;
  vendor_handover_confirmed_at: number | null;
  courier_pickup_confirmed_at: number | null;
  courier_dropoff_confirmed_at: number | null;
  customer_received_confirmed_at: number | null;
  created_at: number;
};

function mapLocation(params: {
  name: string | null;
  line1: string | null;
  city: string | null;
  postalCode: string | null;
  phone: string | null;
  lat: number | null;
  lng: number | null;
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
    lat: params.lat,
    lng: params.lng,
  };
}

function mapOrder(row: CourierTaskRow): Order {
  const pickupName = row.pickup_label?.trim() || (row.vendor_name ? `${row.vendor_name} Pickup` : "Vendor Pickup");

  return {
    id: row.id,
    productName: row.product_names || "-",
    productImageUrl: getProductImageById(row.preview_product_id),
    customerId: row.customer_id,
    vendorId: row.vendor_id,
    courierId: row.courier_id,
    status: isOrderStatus(row.status) ? row.status : "pending",
    paymentStatus: isPaymentStatus(row.payment_status) ? row.payment_status : "pending",
    amount: row.total_amount,
    pickupLocation: mapLocation({
      name: pickupName,
      line1: row.pickup_line1,
      city: row.pickup_city,
      postalCode: row.pickup_postal_code,
      phone: row.pickup_phone,
      lat: row.pickup_lat,
      lng: row.pickup_lng,
    }),
    dropoffLocation: mapLocation({
      name: row.dropoff_label || "Customer Address",
      line1: row.dropoff_line1,
      city: row.dropoff_city,
      postalCode: row.dropoff_postal_code,
      phone: row.dropoff_phone,
      lat: row.dropoff_lat,
      lng: row.dropoff_lng,
    }),
    confirmations: {
      vendorHandoverConfirmedAt: row.vendor_handover_confirmed_at,
      courierPickupConfirmedAt: row.courier_pickup_confirmed_at,
      courierDropoffConfirmedAt: row.courier_dropoff_confirmed_at,
      customerReceivedConfirmedAt: row.customer_received_confirmed_at,
    },
  };
}

function classifyProximity(etaToPickupMin: number | null): Proximity {
  if (etaToPickupMin === null) return "unknown";
  if (etaToPickupMin <= 20) return "near";
  if (etaToPickupMin <= 45) return "medium";
  return "far";
}

function mapStage(order: Order): CourierTaskStage {
  if (order.status === "packed") {
    return "pickup";
  }
  if (order.status === "out_for_delivery") {
    return "deliver";
  }
  return "completed";
}

function taskSelect(whereClause: string) {
  return `
    SELECT
      o.id,
      o.status,
      o.payment_status,
      o.total_amount,
      o.customer_id,
      o.vendor_id,
      o.courier_id,
      o.created_at,
      v.name as vendor_name,
      va.label as pickup_label,
      va.id as pickup_address_id,
      va.line1 as pickup_line1,
      va.city as pickup_city,
      va.postal_code as pickup_postal_code,
      va.phone as pickup_phone,
      va.lat as pickup_lat,
      va.lng as pickup_lng,
      sa.label as dropoff_label,
      sa.id as dropoff_address_id,
      sa.line1 as dropoff_line1,
      sa.city as dropoff_city,
      sa.postal_code as dropoff_postal_code,
      sa.phone as dropoff_phone,
      sa.lat as dropoff_lat,
      sa.lng as dropoff_lng,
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

function getCourierBaseLocation(userId: string): DeliveryLocation | null {
  const row = db
    .prepare(
      `SELECT id, label, line1, city, postal_code, phone, lat, lng
       FROM addresses
       WHERE user_id = ?
       ORDER BY created_at ASC
       LIMIT 1`,
    )
    .get(userId) as CourierBaseRow | undefined;

  if (!row) {
    return null;
  }

  return {
    name: row.label,
    line1: row.line1,
    city: row.city,
    postalCode: row.postal_code,
    phone: row.phone,
    lat: row.lat,
    lng: row.lng,
  };
}

async function toCourierTask(
  row: CourierTaskRow,
  baseLocation: DeliveryLocation | null,
): Promise<CourierTaskItem> {
  if (row.pickup_lat == null || row.pickup_lng == null) {
    if (row.pickup_address_id) {
      const pickupCoords = await ensureAddressCoordinates(row.pickup_address_id);
      if (pickupCoords) {
        row.pickup_lat = pickupCoords.lat;
        row.pickup_lng = pickupCoords.lng;
      }
    }
  }
  if (row.dropoff_lat == null || row.dropoff_lng == null) {
    if (row.dropoff_address_id) {
      const dropoffCoords = await ensureAddressCoordinates(row.dropoff_address_id);
      if (dropoffCoords) {
        row.dropoff_lat = dropoffCoords.lat;
        row.dropoff_lng = dropoffCoords.lng;
      }
    }
  }

  const order = mapOrder(row);
  const baseCoords = toCoordinates(baseLocation?.lat, baseLocation?.lng);
  const pickupCoords = toCoordinates(order.pickupLocation?.lat, order.pickupLocation?.lng);
  const dropoffCoords = toCoordinates(order.dropoffLocation?.lat, order.dropoffLocation?.lng);

  const [baseToPickup, pickupToDropoff] = await Promise.all([
    getRouteEstimate(baseCoords, pickupCoords),
    getRouteEstimate(pickupCoords, dropoffCoords),
  ]);

  const distanceKm =
    baseToPickup.distanceKm === null && pickupToDropoff.distanceKm === null
      ? null
      : (baseToPickup.distanceKm ?? 0) + (pickupToDropoff.distanceKm ?? 0);
  const etaToPickupMin = baseToPickup.durationMin;
  const totalEtaMin =
    baseToPickup.durationMin === null && pickupToDropoff.durationMin === null
      ? null
      : (baseToPickup.durationMin ?? 0) + (pickupToDropoff.durationMin ?? 0);

  return {
    ...order,
    stage: mapStage(order),
    distanceKm,
    proximity: classifyProximity(etaToPickupMin),
    etaToPickupMin,
    totalEtaMin,
    pickupRouteUrl: buildMapsDirectionUrl(baseCoords, pickupCoords),
    dropoffRouteUrl: buildMapsDirectionUrl(pickupCoords, dropoffCoords),
  };
}

export async function getCourierTaskBoard(user: SessionUser) {
  const baseLocation = getCourierBaseLocation(user.id);

  const myRows = db
    .prepare(
      taskSelect("WHERE o.courier_id = ? AND o.status IN ('packed', 'out_for_delivery', 'delivered')"),
    )
    .all(user.id) as CourierTaskRow[];

  const mappedTasks = await Promise.all(myRows.map((row) => toCourierTask(row, baseLocation)));
  const myTasks = mappedTasks.sort((a, b) => {
      const aPickupEta = a.etaToPickupMin ?? Number.MAX_SAFE_INTEGER;
      const bPickupEta = b.etaToPickupMin ?? Number.MAX_SAFE_INTEGER;
      if (aPickupEta !== bPickupEta) return aPickupEta - bPickupEta;
      const aTotalEta = a.totalEtaMin ?? Number.MAX_SAFE_INTEGER;
      const bTotalEta = b.totalEtaMin ?? Number.MAX_SAFE_INTEGER;
      if (aTotalEta !== bTotalEta) return aTotalEta - bTotalEta;
      const score = (item: CourierTaskItem) =>
        item.stage === "deliver" ? 0 : item.stage === "pickup" ? 1 : 2;
      return score(a) - score(b);
    });

  return { baseLocation, suggested: [] as CourierTaskItem[], myTasks };
}

export function canOpenCourierTasks(role: AppRole) {
  return role === "courier" || role === "admin";
}
