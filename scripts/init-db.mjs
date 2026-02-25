import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dbFilePath = process.env.DB_FILE || path.join(process.cwd(), "data", "tajik-mall.sqlite");

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
const db = new DatabaseSync(dbFilePath);
db.exec("PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'customer', 'vendor', 'courier')),
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS addresses (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    label TEXT NOT NULL,
    line1 TEXT NOT NULL,
    city TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    phone TEXT NOT NULL,
    lat REAL,
    lng REAL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL DEFAULT 'general',
    price INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    vendor_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'packed', 'out_for_delivery', 'delivered')),
    payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'mock_paid', 'mock_failed')),
    total_amount INTEGER NOT NULL,
    customer_id TEXT NOT NULL,
    vendor_id TEXT NOT NULL,
    courier_id TEXT,
    shipping_address_id TEXT,
    vendor_handover_confirmed_at INTEGER,
    courier_pickup_confirmed_at INTEGER,
    courier_dropoff_confirmed_at INTEGER,
    customer_received_confirmed_at INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (vendor_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (courier_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (shipping_address_id) REFERENCES addresses(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
  );

  CREATE TABLE IF NOT EXISTS order_events (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    actor_id TEXT,
    action TEXT NOT NULL,
    note TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS route_cache (
    key TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    source TEXT NOT NULL,
    origin_lat REAL NOT NULL,
    origin_lng REAL NOT NULL,
    dest_lat REAL NOT NULL,
    dest_lng REAL NOT NULL,
    distance_km REAL NOT NULL,
    duration_min REAL NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

const productColumns = db.prepare("PRAGMA table_info(products)").all();
const hasCategory = productColumns.some((column) => column.name === "category");
if (!hasCategory) {
  db.exec("ALTER TABLE products ADD COLUMN category TEXT NOT NULL DEFAULT 'general';");
}

const orderColumns = db.prepare("PRAGMA table_info(orders)").all();
const orderColumnNames = new Set(orderColumns.map((column) => column.name));
if (!orderColumnNames.has("vendor_handover_confirmed_at")) {
  db.exec("ALTER TABLE orders ADD COLUMN vendor_handover_confirmed_at INTEGER;");
}
if (!orderColumnNames.has("courier_pickup_confirmed_at")) {
  db.exec("ALTER TABLE orders ADD COLUMN courier_pickup_confirmed_at INTEGER;");
}
if (!orderColumnNames.has("courier_dropoff_confirmed_at")) {
  db.exec("ALTER TABLE orders ADD COLUMN courier_dropoff_confirmed_at INTEGER;");
}
if (!orderColumnNames.has("customer_received_confirmed_at")) {
  db.exec("ALTER TABLE orders ADD COLUMN customer_received_confirmed_at INTEGER;");
}

const addressColumns = db.prepare("PRAGMA table_info(addresses)").all();
const addressColumnNames = new Set(addressColumns.map((column) => column.name));
if (!addressColumnNames.has("lat")) {
  db.exec("ALTER TABLE addresses ADD COLUMN lat REAL;");
}
if (!addressColumnNames.has("lng")) {
  db.exec("ALTER TABLE addresses ADD COLUMN lng REAL;");
}

const now = Date.now();
db.exec("BEGIN");
try {
  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      email = excluded.email,
      password_hash = excluded.password_hash,
      role = excluded.role
  `);
  insertUser.run("usr_admin", "Admin User", "admin@tajikmall.com", hashPassword("admin123"), "admin", now);
  insertUser.run("usr_customer_1", "Customer One", "customer@tajikmall.com", hashPassword("customer123"), "customer", now);
  insertUser.run("usr_customer_2", "Customer Two", "customer2@tajikmall.com", hashPassword("customer123"), "customer", now);
  insertUser.run("usr_vendor_1", "Vendor One", "vendor@tajikmall.com", hashPassword("vendor123"), "vendor", now);
  insertUser.run("usr_vendor_2", "Vendor Two", "vendor2@tajikmall.com", hashPassword("vendor123"), "vendor", now);
  insertUser.run("usr_courier_1", "Courier One", "courier@tajikmall.com", hashPassword("courier123"), "courier", now);
  insertUser.run("usr_courier_2", "Courier Two", "courier2@tajikmall.com", hashPassword("courier123"), "courier", now);

  const upsertAddress = db.prepare(`
    INSERT INTO addresses (id, user_id, label, line1, city, postal_code, phone, lat, lng, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      user_id = excluded.user_id,
      label = excluded.label,
      line1 = excluded.line1,
      city = excluded.city,
      postal_code = excluded.postal_code,
      phone = excluded.phone,
      lat = excluded.lat,
      lng = excluded.lng
  `);
  upsertAddress.run(
    "addr_customer_1",
    "usr_customer_1",
    "Home",
    "12 First Street",
    "Tehran",
    "1111111111",
    "09120000000",
    35.6892,
    51.389,
    now,
  );
  upsertAddress.run(
    "addr_customer_2",
    "usr_customer_2",
    "Office",
    "95 Work Ave",
    "Tehran",
    "2222222222",
    "09121111111",
    35.7153,
    51.4043,
    now,
  );
  upsertAddress.run(
    "addr_vendor_1_pickup",
    "usr_vendor_1",
    "Vendor 1 Warehouse",
    "22 Rudaki Avenue",
    "Dushanbe",
    "734000",
    "+992900001001",
    38.5733,
    68.787,
    now,
  );
  upsertAddress.run(
    "addr_vendor_2_pickup",
    "usr_vendor_2",
    "Vendor 2 Warehouse",
    "17 Ismoili Somoni Street",
    "Khujand",
    "735700",
    "+992900001002",
    40.2826,
    69.6222,
    now,
  );
  upsertAddress.run(
    "addr_courier_1_base",
    "usr_courier_1",
    "Courier 1 Base",
    "4 Navoi Street",
    "Dushanbe",
    "734001",
    "+992900002001",
    38.5682,
    68.7803,
    now,
  );
  upsertAddress.run(
    "addr_courier_2_base",
    "usr_courier_2",
    "Courier 2 Base",
    "10 Syrdarya Avenue",
    "Khujand",
    "735701",
    "+992900002002",
    40.2898,
    69.6207,
    now,
  );

  const upsertProduct = db.prepare(`
    INSERT INTO products (id, title, description, category, price, stock, is_active, vendor_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      category = excluded.category,
      price = excluded.price,
      stock = excluded.stock,
      is_active = excluded.is_active,
      vendor_id = excluded.vendor_id,
      updated_at = excluded.updated_at
  `);
  upsertProduct.run("prd_rice", "Premium Tajik Rice (1kg)", "High quality long-grain rice", "food", 24, 120, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_honey", "Natural Mountain Honey (500g)", "Pure natural honey", "food", 68, 40, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_pasta", "Whole Wheat Pasta (700g)", "Healthy whole grain pasta", "food", 19, 90, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_tea", "Black Tea (450g)", "Aromatic black tea", "food", 42, 65, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_flour", "All-Purpose Flour (1kg)", "Baking and cooking flour", "food", 17, 130, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_lentils", "Red Lentils (900g)", "Fast-cooking protein-rich lentils", "food", 29, 95, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_olive_oil", "Extra Virgin Olive Oil (1L)", "Cold-pressed olive oil", "food", 95, 48, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_dates", "Premium Dates (700g)", "Naturally sweet soft dates", "food", 54, 88, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_chickpeas", "Chickpeas (1kg)", "Ideal for soups and salads", "food", 27, 105, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_jam", "Apricot Jam (450g)", "Fruit jam with low sugar", "food", 33, 76, 1, "usr_vendor_1", now, now);
  upsertProduct.run("prd_detergent", "Laundry Detergent (2L)", "For colored and mixed fabrics", "home", 57, 70, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_towel", "Kitchen Paper Towels (4-pack)", "Soft and absorbent towels", "home", 23, 55, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_trash_bag", "Heavy-Duty Trash Bags (20-roll)", "Thick and leak-resistant", "home", 14, 110, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_glass_cleaner", "Glass Cleaner Spray (750ml)", "Streak-free cleaner", "home", 26, 75, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_dish_soap", "Dishwashing Liquid (1L)", "Cuts grease quickly", "home", 21, 112, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_sponges", "Kitchen Sponges (6-pack)", "Soft scrub with durable foam", "home", 12, 140, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_floor_cleaner", "Floor Cleaner (1.5L)", "Fresh scent and no residue", "home", 39, 82, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_storage_box", "Storage Box Set (3 pcs)", "Stackable transparent boxes", "home", 49, 60, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_air_freshener", "Air Freshener Spray (300ml)", "Long-lasting room fragrance", "home", 18, 98, 1, "usr_vendor_2", now, now);
  upsertProduct.run("prd_bath_tissue", "Bath Tissue (12-roll)", "Soft and strong tissue rolls", "home", 31, 73, 1, "usr_vendor_2", now, now);

  db.prepare(
    `UPDATE products
     SET is_active = 0, updated_at = ?
     WHERE id IN ('prd_mouse', 'prd_keyboard', 'prd_monitor')`,
  ).run(now);

  const upsertOrder = db.prepare(`
    INSERT INTO orders (
      id, status, payment_status, total_amount, customer_id, vendor_id, courier_id, shipping_address_id,
      vendor_handover_confirmed_at, courier_pickup_confirmed_at, courier_dropoff_confirmed_at, customer_received_confirmed_at,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      status = excluded.status,
      payment_status = excluded.payment_status,
      total_amount = excluded.total_amount,
      customer_id = excluded.customer_id,
      vendor_id = excluded.vendor_id,
      courier_id = excluded.courier_id,
      shipping_address_id = excluded.shipping_address_id,
      vendor_handover_confirmed_at = excluded.vendor_handover_confirmed_at,
      courier_pickup_confirmed_at = excluded.courier_pickup_confirmed_at,
      courier_dropoff_confirmed_at = excluded.courier_dropoff_confirmed_at,
      customer_received_confirmed_at = excluded.customer_received_confirmed_at,
      updated_at = excluded.updated_at
  `);
  upsertOrder.run(
    "ord_1001",
    "pending",
    "pending",
    111,
    "usr_customer_1",
    "usr_vendor_1",
    "usr_courier_1",
    "addr_customer_1",
    null,
    null,
    null,
    null,
    now,
    now,
  );
  upsertOrder.run(
    "ord_1002",
    "packed",
    "mock_paid",
    94,
    "usr_customer_1",
    "usr_vendor_2",
    "usr_courier_2",
    "addr_customer_1",
    null,
    null,
    null,
    null,
    now,
    now,
  );
  upsertOrder.run(
    "ord_1003",
    "out_for_delivery",
    "mock_paid",
    110,
    "usr_customer_2",
    "usr_vendor_1",
    "usr_courier_1",
    "addr_customer_2",
    now,
    now,
    null,
    null,
    now,
    now,
  );

  const upsertOrderItem = db.prepare(`
    INSERT INTO order_items (id, order_id, product_id, quantity, unit_price)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      order_id = excluded.order_id,
      product_id = excluded.product_id,
      quantity = excluded.quantity,
      unit_price = excluded.unit_price
  `);
  upsertOrderItem.run("item_1001", "ord_1001", "prd_honey", 1, 68);
  upsertOrderItem.run("item_1002", "ord_1001", "prd_pasta", 1, 19);
  upsertOrderItem.run("item_1003", "ord_1001", "prd_rice", 1, 24);
  upsertOrderItem.run("item_1004", "ord_1002", "prd_detergent", 1, 57);
  upsertOrderItem.run("item_1005", "ord_1002", "prd_towel", 1, 23);
  upsertOrderItem.run("item_1006", "ord_1002", "prd_trash_bag", 1, 14);
  upsertOrderItem.run("item_1007", "ord_1003", "prd_tea", 1, 42);
  upsertOrderItem.run("item_1008", "ord_1003", "prd_honey", 1, 68);

  const insertEvent = db.prepare(`
    INSERT OR IGNORE INTO order_events (id, order_id, actor_id, action, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertEvent.run("evt_1001", "ord_1001", "usr_customer_1", "ORDER_CREATED", "Order created by customer", now);
  insertEvent.run("evt_1002", "ord_1002", "usr_vendor_2", "ORDER_PACKED", "Vendor packed the order", now);
  insertEvent.run("evt_1003", "ord_1003", "usr_courier_1", "OUT_FOR_DELIVERY", "Courier started delivery", now);

  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}

console.log(`SQLite initialized at: ${dbFilePath}`);
