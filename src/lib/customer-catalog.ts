import { db } from "@/lib/db";
import { getProductImageById } from "@/lib/product-media";
import { isPaymentStatus } from "@/lib/roles";
import { createId } from "@/lib/security";
import { Address, CreateOrderItemInput, Order, PaymentStatus, Product } from "@/lib/types";

type ProductRow = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  price: number;
  stock: number;
  vendor_id: string;
  vendor_name: string;
};

type AddressRow = {
  id: string;
  label: string;
  line1: string;
  city: string;
  postal_code: string;
  phone: string;
  lat: number | null;
  lng: number | null;
};

type CourierLoadRow = {
  id: string;
};

type CreatedOrderRow = {
  id: string;
  status: string;
  payment_status: string;
  total_amount: number;
  customer_id: string;
  vendor_id: string;
  courier_id: string | null;
  product_names: string | null;
  preview_product_id: string | null;
};

function mapProduct(row: ProductRow): Product {
  const category = row.category === "food" || row.category === "home" ? row.category : "general";
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: getProductImageById(row.id),
    category,
    price: row.price,
    stock: row.stock,
    vendorId: row.vendor_id,
    vendorName: row.vendor_name,
  };
}

function mapAddress(row: AddressRow): Address {
  return {
    id: row.id,
    label: row.label,
    line1: row.line1,
    city: row.city,
    postalCode: row.postal_code,
    phone: row.phone,
    lat: row.lat,
    lng: row.lng,
  };
}

function mapCreatedOrder(row: CreatedOrderRow): Order {
  return {
    id: row.id,
    productName: row.product_names || "-",
    productImageUrl: getProductImageById(row.preview_product_id),
    customerId: row.customer_id,
    vendorId: row.vendor_id,
    courierId: row.courier_id,
    status:
      row.status === "accepted" ||
      row.status === "packed" ||
      row.status === "out_for_delivery" ||
      row.status === "delivered"
        ? row.status
        : "pending",
    paymentStatus:
      row.payment_status === "mock_paid" || row.payment_status === "mock_failed"
        ? row.payment_status
        : "pending",
    amount: row.total_amount,
    pickupLocation: null,
    dropoffLocation: null,
    confirmations: {
      vendorHandoverConfirmedAt: null,
      courierPickupConfirmedAt: null,
      courierDropoffConfirmedAt: null,
      customerReceivedConfirmedAt: null,
    },
  };
}

export async function getCustomerCatalog(customerId: string) {
  const products = db
    .prepare(
      `SELECT
        p.id,
        p.title,
        p.description,
        p.category,
        p.price,
        p.stock,
        p.vendor_id,
        u.name as vendor_name
       FROM products p
       JOIN users u ON u.id = p.vendor_id
       WHERE p.is_active = 1
       ORDER BY p.category ASC, p.title ASC`,
    )
    .all() as ProductRow[];

  const addresses = db
    .prepare(
      `SELECT id, label, line1, city, postal_code, phone
              , lat, lng
       FROM addresses
       WHERE user_id = ?
       ORDER BY created_at ASC`,
    )
    .all(customerId) as AddressRow[];

  return {
    products: products.map(mapProduct),
    addresses: addresses.map(mapAddress),
  };
}

function selectOrderById(orderId: string) {
  return db
    .prepare(
      `SELECT
        o.id,
        o.status,
        o.payment_status,
        o.total_amount,
        o.customer_id,
        o.vendor_id,
        o.courier_id,
        MIN(p.id) as preview_product_id,
        COALESCE(GROUP_CONCAT(p.title, ', '), '') AS product_names
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE o.id = ?
       GROUP BY o.id`,
    )
    .get(orderId) as CreatedOrderRow | undefined;
}

function pickAvailableCourier() {
  const row = db
    .prepare(
      `SELECT u.id
       FROM users u
       LEFT JOIN orders o
         ON o.courier_id = u.id
         AND o.status != 'delivered'
       WHERE u.role = 'courier'
       GROUP BY u.id
       ORDER BY COUNT(o.id) ASC, u.id ASC
       LIMIT 1`,
    )
    .get() as CourierLoadRow | undefined;

  return row?.id ?? null;
}

export async function createCustomerOrder(params: {
  customerId: string;
  addressId: string;
  items: CreateOrderItemInput[];
  paymentStatus: PaymentStatus;
}) {
  if (params.items.length === 0) {
    return { type: "invalid" as const, message: "Cart is empty." };
  }

  if (!isPaymentStatus(params.paymentStatus)) {
    return { type: "invalid" as const, message: "Invalid payment status." };
  }

  if (params.paymentStatus !== "mock_paid") {
    return {
      type: "payment_failed" as const,
      message: "Mock payment failed. Order was not created.",
    };
  }

  const uniqueIds = [...new Set(params.items.map((item) => item.productId))];
  if (uniqueIds.length !== params.items.length) {
    return {
      type: "invalid" as const,
      message: "Duplicate products are not allowed. Increase quantity instead.",
    };
  }

  const quantityMap = new Map<string, number>();
  for (const item of params.items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      return { type: "invalid" as const, message: "Invalid quantity." };
    }
    quantityMap.set(item.productId, item.quantity);
  }

  const address = db
    .prepare(
      `SELECT id FROM addresses WHERE id = ? AND user_id = ?`,
    )
    .get(params.addressId, params.customerId) as { id: string } | undefined;
  if (!address) {
    return { type: "invalid" as const, message: "Address not found for customer." };
  }

  const productRows = db
    .prepare(
      `SELECT id, title, description, category, price, stock, vendor_id, '' as vendor_name
       FROM products
       WHERE id IN (${uniqueIds.map(() => "?").join(", ")})
         AND is_active = 1`,
    )
    .all(...uniqueIds) as ProductRow[];

  if (productRows.length !== uniqueIds.length) {
    return { type: "invalid" as const, message: "One or more products are invalid or inactive." };
  }

  const vendorIds = new Set(productRows.map((product) => product.vendor_id));
  if (vendorIds.size !== 1) {
    return {
      type: "invalid" as const,
      message: "For MVP, all items in one order must be from the same vendor.",
    };
  }

  for (const product of productRows) {
    const quantity = quantityMap.get(product.id) ?? 0;
    if (product.stock < quantity) {
      return {
        type: "invalid" as const,
        message: `Insufficient stock for ${product.title}.`,
      };
    }
  }

  const vendorId = productRows[0].vendor_id;
  const courierId = pickAvailableCourier();
  if (!courierId) {
    return { type: "invalid" as const, message: "No courier available." };
  }

  const totalAmount = productRows.reduce((sum, product) => {
    const quantity = quantityMap.get(product.id) ?? 0;
    return sum + product.price * quantity;
  }, 0);

  const now = Date.now();
  const orderId = createId("ord");

  db.exec("BEGIN");
  try {
    db.prepare(
      `INSERT INTO orders (
        id, status, payment_status, total_amount, customer_id, vendor_id, courier_id, shipping_address_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      orderId,
      "pending",
      params.paymentStatus,
      totalAmount,
      params.customerId,
      vendorId,
      courierId,
      params.addressId,
      now,
      now,
    );

    const insertItemStatement = db.prepare(
      `INSERT INTO order_items (id, order_id, product_id, quantity, unit_price)
       VALUES (?, ?, ?, ?, ?)`,
    );
    const updateStockStatement = db.prepare(
      `UPDATE products
       SET stock = stock - ?, updated_at = ?
       WHERE id = ?`,
    );

    for (const product of productRows) {
      const quantity = quantityMap.get(product.id) ?? 0;
      insertItemStatement.run(createId("item"), orderId, product.id, quantity, product.price);
      updateStockStatement.run(quantity, now, product.id);
    }

    db.prepare(
      `INSERT INTO order_events (id, order_id, actor_id, action, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      createId("evt"),
      orderId,
      params.customerId,
      "ORDER_CREATED",
      "Order created by customer checkout flow",
      now,
    );

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  const createdOrderRow = selectOrderById(orderId);
  if (!createdOrderRow) {
    return { type: "invalid" as const, message: "Order created but cannot be loaded." };
  }

  return { type: "ok" as const, order: mapCreatedOrder(createdOrderRow) };
}
