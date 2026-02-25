import { db } from "@/lib/db";

type Coordinates = {
  lat: number;
  lng: number;
};

type AddressLookupRow = {
  id: string;
  line1: string;
  city: string;
  postal_code: string;
  lat: number | null;
  lng: number | null;
};

type RouteCacheRow = {
  distance_km: number;
  duration_min: number;
  source: string;
  updated_at: number;
};

const MAP_PROVIDER = process.env.MAP_PROVIDER?.toLowerCase() || "osrm";
const MAP_GEOCODE_COUNTRY = process.env.MAP_GEOCODE_COUNTRY || "";
const ROUTE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const HTTP_TIMEOUT_MS = Number(process.env.MAP_TIMEOUT_MS || 5000);

let schemaReady = false;

function ensureMapSchema() {
  if (schemaReady) return;

  const addressColumns = db.prepare("PRAGMA table_info(addresses)").all() as Array<{ name: string }>;
  const addressColumnNames = new Set(addressColumns.map((column) => column.name));
  if (!addressColumnNames.has("lat")) {
    db.exec("ALTER TABLE addresses ADD COLUMN lat REAL;");
  }
  if (!addressColumnNames.has("lng")) {
    db.exec("ALTER TABLE addresses ADD COLUMN lng REAL;");
  }

  db.exec(`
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
  schemaReady = true;
}

function abortAfter(ms: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, done: () => clearTimeout(timeout) };
}

function isValidCoord(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= 180;
}

function toCoordOrNull(lat: number | null | undefined, lng: number | null | undefined): Coordinates | null {
  if (!isValidCoord(lat) || !isValidCoord(lng) || lat == null || lng == null) {
    return null;
  }
  return { lat, lng };
}

function roundCoord(value: number) {
  return Math.round(value * 1e5) / 1e5;
}

function buildRouteCacheKey(origin: Coordinates, dest: Coordinates) {
  return [
    MAP_PROVIDER,
    roundCoord(origin.lat),
    roundCoord(origin.lng),
    roundCoord(dest.lat),
    roundCoord(dest.lng),
  ].join("|");
}

function haversineKm(a: Coordinates, b: Coordinates) {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const earthKm = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const p =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * earthKm * Math.asin(Math.sqrt(p));
}

function fallbackRoute(origin: Coordinates, dest: Coordinates) {
  const directKm = haversineKm(origin, dest);
  const practicalKm = Math.max(directKm * 1.28, 1);
  const durationMin = (practicalKm / 35) * 60;
  return { distanceKm: practicalKm, durationMin, source: "fallback" as const };
}

async function fetchOsrmRoute(origin: Coordinates, dest: Coordinates) {
  const originCoord = `${origin.lng},${origin.lat}`;
  const destCoord = `${dest.lng},${dest.lat}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${originCoord};${destCoord}?overview=false&alternatives=false`;

  const { signal, done } = abortAfter(HTTP_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "tajik-mall-mvp/1.0",
      },
      signal,
    });
    if (!response.ok) {
      throw new Error(`OSRM responded with ${response.status}`);
    }
    const payload = (await response.json()) as {
      routes?: Array<{ distance: number; duration: number }>;
    };
    const route = payload.routes?.[0];
    if (!route || !Number.isFinite(route.distance) || !Number.isFinite(route.duration)) {
      throw new Error("No route result");
    }
    return {
      distanceKm: route.distance / 1000,
      durationMin: route.duration / 60,
      source: "osrm" as const,
    };
  } finally {
    done();
  }
}

function saveRouteCache(params: {
  key: string;
  origin: Coordinates;
  dest: Coordinates;
  distanceKm: number;
  durationMin: number;
  source: string;
}) {
  const now = Date.now();
  db.prepare(
    `INSERT INTO route_cache (
      key, provider, source, origin_lat, origin_lng, dest_lat, dest_lng, distance_km, duration_min, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      provider = excluded.provider,
      source = excluded.source,
      origin_lat = excluded.origin_lat,
      origin_lng = excluded.origin_lng,
      dest_lat = excluded.dest_lat,
      dest_lng = excluded.dest_lng,
      distance_km = excluded.distance_km,
      duration_min = excluded.duration_min,
      updated_at = excluded.updated_at`,
  ).run(
    params.key,
    MAP_PROVIDER,
    params.source,
    params.origin.lat,
    params.origin.lng,
    params.dest.lat,
    params.dest.lng,
    params.distanceKm,
    params.durationMin,
    now,
  );
}

function readRouteCache(key: string) {
  const row = db
    .prepare(
      `SELECT distance_km, duration_min, source, updated_at
       FROM route_cache
       WHERE key = ?`,
    )
    .get(key) as RouteCacheRow | undefined;

  if (!row) return null;
  if (Date.now() - row.updated_at > ROUTE_CACHE_TTL_MS) return null;
  return row;
}

export async function getRouteEstimate(origin: Coordinates | null, dest: Coordinates | null) {
  ensureMapSchema();

  if (!origin || !dest) {
    return { distanceKm: null, durationMin: null, source: "missing" as const };
  }

  const key = buildRouteCacheKey(origin, dest);
  const cached = readRouteCache(key);
  if (cached) {
    return {
      distanceKm: cached.distance_km,
      durationMin: cached.duration_min,
      source: cached.source,
    };
  }

  try {
    const result = await fetchOsrmRoute(origin, dest);
    saveRouteCache({
      key,
      origin,
      dest,
      distanceKm: result.distanceKm,
      durationMin: result.durationMin,
      source: result.source,
    });
    return result;
  } catch {
    const result = fallbackRoute(origin, dest);
    saveRouteCache({
      key,
      origin,
      dest,
      distanceKm: result.distanceKm,
      durationMin: result.durationMin,
      source: result.source,
    });
    return result;
  }
}

async function geocodeAddress(address: AddressLookupRow) {
  const query = [address.line1, address.city, address.postal_code, MAP_GEOCODE_COUNTRY]
    .filter(Boolean)
    .join(", ");

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");

  const { signal, done } = abortAfter(HTTP_TIMEOUT_MS);
  try {
    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "tajik-mall-mvp/1.0",
        Accept: "application/json",
      },
      signal,
    });
    if (!response.ok) {
      throw new Error(`Nominatim responded with ${response.status}`);
    }
    const payload = (await response.json()) as Array<{ lat: string; lon: string }>;
    const first = payload[0];
    if (!first) {
      return null;
    }

    const lat = Number(first.lat);
    const lng = Number(first.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    return { lat, lng };
  } finally {
    done();
  }
}

export async function ensureAddressCoordinates(addressId: string) {
  ensureMapSchema();

  const row = db
    .prepare(
      `SELECT id, line1, city, postal_code, lat, lng
       FROM addresses
       WHERE id = ?`,
    )
    .get(addressId) as AddressLookupRow | undefined;

  if (!row) {
    return null;
  }

  const cached = toCoordOrNull(row.lat, row.lng);
  if (cached) {
    return cached;
  }

  const geocoded = await geocodeAddress(row);
  if (!geocoded) {
    return null;
  }

  db.prepare(
    `UPDATE addresses
     SET lat = ?, lng = ?
     WHERE id = ?`,
  ).run(geocoded.lat, geocoded.lng, addressId);

  return geocoded;
}

export function toCoordinates(lat: number | null | undefined, lng: number | null | undefined) {
  return toCoordOrNull(lat, lng);
}

export function buildMapsDirectionUrl(origin: Coordinates | null, destination: Coordinates | null) {
  if (!origin || !destination) {
    return null;
  }

  const url = new URL("https://www.google.com/maps/dir/");
  url.searchParams.set("api", "1");
  url.searchParams.set("origin", `${origin.lat},${origin.lng}`);
  url.searchParams.set("destination", `${destination.lat},${destination.lng}`);
  url.searchParams.set("travelmode", "driving");
  return url.toString();
}
