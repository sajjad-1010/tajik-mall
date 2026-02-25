"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { CourierNav } from "@/components/courier-nav";
import { formatSomoni } from "@/lib/currency";
import { AppRole, DeliveryLocation, OrderMilestone, OrderStatus } from "@/lib/types";

type Proximity = "near" | "medium" | "far" | "unknown";

type CourierTaskItem = {
  id: string;
  productName: string;
  productImageUrl: string;
  customerId: string;
  vendorId: string;
  courierId: string | null;
  status: OrderStatus;
  paymentStatus: string;
  amount: number;
  pickupLocation: DeliveryLocation | null;
  dropoffLocation: DeliveryLocation | null;
  distanceKm: number | null;
  proximity: Proximity;
  etaToPickupMin: number | null;
  totalEtaMin: number | null;
  pickupRouteUrl: string | null;
  dropoffRouteUrl: string | null;
  confirmations: {
    vendorHandoverConfirmedAt: number | null;
    courierPickupConfirmedAt: number | null;
    courierDropoffConfirmedAt: number | null;
    customerReceivedConfirmedAt: number | null;
  };
};

type ResponsePayload = {
  role: "courier";
  actorRole: AppRole;
  userId: string;
  baseLocation: DeliveryLocation | null;
  suggested: CourierTaskItem[];
  myTasks: CourierTaskItem[];
  error?: string;
};

type ActionPayload = {
  message?: string;
  error?: string;
};

export function CourierTaskFinder() {
  const [data, setData] = useState<ResponsePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [processingOrderId, setProcessingOrderId] = useState<string | null>(null);

  async function loadTasks() {
    const response = await fetch("/api/courier/tasks", { cache: "no-store" });
    const payload = (await response.json()) as ResponsePayload;
    if (!response.ok) {
      throw new Error(payload.error || "Failed to load courier tasks.");
    }
    setData(payload);
  }

  useEffect(() => {
    async function load() {
      try {
        await loadTasks();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const inProgressCount = useMemo(
    () => (data?.myTasks ?? []).filter((item) => item.status !== "delivered").length,
    [data?.myTasks],
  );

  async function confirmMilestone(orderId: string, milestone: OrderMilestone) {
    setError(null);
    setNotice(null);
    setProcessingOrderId(orderId);

    try {
      const response = await fetch(`/api/orders/${orderId}/confirm`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestone }),
      });
      const payload = (await response.json()) as ActionPayload;
      if (!response.ok) {
        throw new Error(payload.error || "Could not confirm milestone.");
      }
      setNotice(payload.message || "Milestone confirmed.");
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setProcessingOrderId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
        <div className="mx-auto max-w-[1380px] rounded-[30px] border border-[#d6d0c7] bg-[#f8f5ef] p-6">
          Loading task finder...
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
        <div className="mx-auto max-w-[1380px] rounded-[30px] border border-red-200 bg-red-50 p-6 text-red-700">
          {error}
        </div>
      </main>
    );
  }

  if (!data) return null;

  return (
    <main className="min-h-screen bg-[#e8e3dc] px-8 py-6">
      <div className="mx-auto w-full max-w-[1380px] rounded-[30px] border border-[#d6d0c7] bg-[#f8f5ef] p-6 shadow-[0_30px_80px_rgba(39,34,26,0.12)]">
        <header className="space-y-4 border-b border-[#e5dfd6] pb-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#857d71]">Courier Panel</p>
              <h1 className="mt-1 text-4xl font-semibold tracking-tight text-[#2f2a23]">Task Finder</h1>
              <p className="mt-1 text-sm text-[#6f675c]">
                Manual accept is disabled. Orders are auto-assigned to couriers.
              </p>
            </div>
            <Link href="/" className="text-sm text-[#5f584d] underline underline-offset-4">
              Back to role switcher
            </Link>
          </div>

          <CourierNav />

          <div className="grid gap-3 md:grid-cols-3">
            <MetricCard label="My Total Tasks" value={String(data.myTasks.length)} />
            <MetricCard label="In Progress" value={String(inProgressCount)} />
            <MetricCard
              label="Completed"
              value={String(data.myTasks.filter((task) => task.status === "delivered").length)}
            />
          </div>

          <div className="rounded-xl border border-[#e1d9cc] bg-white p-3 text-sm text-[#5f584d]">
            <p className="font-semibold">Courier Base</p>
            {data.baseLocation ? (
              <p className="mt-1">
                {data.baseLocation.name} | {data.baseLocation.line1} | {data.baseLocation.city}
              </p>
            ) : (
              <p className="mt-1">No base address found for this courier account.</p>
            )}
          </div>
        </header>

        {error && (
          <section className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </section>
        )}

        {notice && (
          <section className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {notice}
          </section>
        )}

        <section className="mt-6">
          <h2 className="text-xl font-semibold text-[#2f2a23]">My Delivery Tasks (Nearest First)</h2>
          <p className="mt-1 text-sm text-[#756d61]">
            Required confirmations:
            {" "}
            <strong>Vendor Handed Over</strong> + <strong>Courier Picked Up</strong>
            {" "}
            {"->"} Out for Delivery
            {" "}
            {"->"}
            {" "}
            <strong>Courier Delivered</strong> + <strong>Customer Received</strong>
            {" "}
            {"->"} Delivered
          </p>
          <div className="mt-3 space-y-3">
            {data.myTasks.length === 0 ? (
              <article className="rounded-2xl border border-[#dfd8cd] bg-white p-6 text-[#6a6357]">
                No assigned tasks right now.
              </article>
            ) : (
              data.myTasks.map((task) => {
                const canConfirmPickup =
                  task.status === "packed" && !task.confirmations.courierPickupConfirmedAt;
                const canConfirmDropoff =
                  task.status === "out_for_delivery" && !task.confirmations.courierDropoffConfirmedAt;

                return (
                  <TaskCard
                    key={task.id}
                    task={task}
                    busy={processingOrderId === task.id}
                    canConfirmPickup={canConfirmPickup}
                    canConfirmDropoff={canConfirmDropoff}
                    onConfirmPickup={() => confirmMilestone(task.id, "courier_pickup")}
                    onConfirmDropoff={() => confirmMilestone(task.id, "courier_dropoff")}
                  />
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function MetricCard(props: { label: string; value: string }) {
  return (
    <article className="rounded-xl border border-[#e6dfd3] bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-[#817a6f]">{props.label}</p>
      <p className="mt-2 text-xl font-semibold text-[#2f2a23]">{props.value}</p>
    </article>
  );
}

function TaskCard(props: {
  task: CourierTaskItem;
  busy: boolean;
  canConfirmPickup: boolean;
  canConfirmDropoff: boolean;
  onConfirmPickup: () => void;
  onConfirmDropoff: () => void;
}) {
  const milestones = [
    {
      label: "Vendor handed over",
      done: Boolean(props.task.confirmations.vendorHandoverConfirmedAt),
    },
    {
      label: "Courier picked up",
      done: Boolean(props.task.confirmations.courierPickupConfirmedAt),
    },
    {
      label: "Courier delivered",
      done: Boolean(props.task.confirmations.courierDropoffConfirmedAt),
    },
    {
      label: "Customer received",
      done: Boolean(props.task.confirmations.customerReceivedConfirmedAt),
    },
  ];

  return (
    <article className="rounded-2xl border border-[#dfd8cd] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={props.task.productImageUrl}
            alt={props.task.productName}
            className="h-16 w-16 rounded-lg border border-[#e3dbcd] object-cover"
          />
          <div className="space-y-1">
            <p className="text-lg font-semibold text-[#2f2a23]">{props.task.productName}</p>
            <p className="text-xs text-[#7a7266]">
              Order {props.task.id} | Vendor {props.task.vendorId} | Customer {props.task.customerId}
            </p>
            <DistanceBadge distanceKm={props.task.distanceKm} proximity={props.task.proximity} />
            <EtaBadge etaToPickupMin={props.task.etaToPickupMin} totalEtaMin={props.task.totalEtaMin} />
          </div>
        </div>
        <div className="text-right">
          <StatusBadge status={props.task.status} />
          <p className="mt-2 text-sm font-semibold text-[#2f2a23]">{formatSomoni(props.task.amount)}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-4">
        {milestones.map((milestone) => (
          <div key={milestone.label} className="space-y-2">
            <div className={`h-1 rounded-full ${milestone.done ? "bg-[#5f7b4e]" : "bg-[#e8e0d2]"}`} />
            <p className={`text-xs ${milestone.done ? "font-semibold text-[#445a38]" : "text-[#8b8377]"}`}>
              {milestone.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <LocationCard title="Pickup (Sender)" location={props.task.pickupLocation} />
        <LocationCard title="Drop-off (Receiver)" location={props.task.dropoffLocation} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {props.canConfirmPickup ? (
          <button
            type="button"
            onClick={props.onConfirmPickup}
            disabled={props.busy}
            className="rounded-md bg-[#5f7b4e] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#4f6b3f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {props.busy ? "Updating..." : "Picked Up (Courier)"}
          </button>
        ) : null}

        {props.canConfirmDropoff ? (
          <button
            type="button"
            onClick={props.onConfirmDropoff}
            disabled={props.busy}
            className="rounded-md bg-[#5f7b4e] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#4f6b3f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {props.busy ? "Updating..." : "Delivered to Customer (Courier)"}
          </button>
        ) : null}

        {!props.canConfirmPickup && !props.canConfirmDropoff ? (
          <span className="rounded-full border border-[#dfd8ca] bg-[#faf6ef] px-3 py-1 text-xs font-semibold text-[#666054]">
            Waiting for the next milestone.
          </span>
        ) : null}

        {props.task.pickupRouteUrl ? (
          <a
            href={props.task.pickupRouteUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-[#dbd2c5] bg-[#fbf7f0] px-3 py-2 text-sm font-semibold text-[#5e564b]"
          >
            Open Route to Pickup
          </a>
        ) : null}
        {props.task.dropoffRouteUrl ? (
          <a
            href={props.task.dropoffRouteUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-[#dbd2c5] bg-[#fbf7f0] px-3 py-2 text-sm font-semibold text-[#5e564b]"
          >
            Open Route to Drop-off
          </a>
        ) : null}
      </div>
    </article>
  );
}

function LocationCard(props: { title: string; location: DeliveryLocation | null }) {
  return (
    <section className="rounded-xl border border-[#e6dfd2] bg-[#fcfaf6] p-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7d7569]">{props.title}</p>
      {props.location ? (
        <div className="mt-2 space-y-1 text-sm text-[#433d34]">
          <p className="font-semibold">{props.location.name}</p>
          <p>{props.location.line1}</p>
          <p>
            {props.location.city} | {props.location.postalCode}
          </p>
          <p>Phone: {props.location.phone}</p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-[#7d7569]">Location details are not set yet.</p>
      )}
    </section>
  );
}

function DistanceBadge(props: { distanceKm: number | null; proximity: Proximity }) {
  const palette =
    props.proximity === "near"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : props.proximity === "medium"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : props.proximity === "far"
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-slate-200 bg-slate-100 text-slate-600";

  const label =
    props.distanceKm === null ? "Distance unavailable" : `Estimated route: ${Math.round(props.distanceKm)} km`;

  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${palette}`}>
      {label}
    </span>
  );
}

function EtaBadge(props: { etaToPickupMin: number | null; totalEtaMin: number | null }) {
  if (props.etaToPickupMin === null && props.totalEtaMin === null) {
    return <p className="text-xs text-[#7a7266]">ETA unavailable</p>;
  }

  const pickup = props.etaToPickupMin === null ? "-" : `${Math.round(props.etaToPickupMin)} min`;
  const total = props.totalEtaMin === null ? "-" : `${Math.round(props.totalEtaMin)} min`;

  return (
    <p className="text-xs font-medium text-[#595145]">
      ETA pickup: {pickup} | ETA total route: {total}
    </p>
  );
}

function StatusBadge(props: { status: OrderStatus }) {
  const palette =
    props.status === "delivered"
      ? "bg-emerald-100 text-emerald-700"
      : props.status === "out_for_delivery"
        ? "bg-amber-100 text-amber-700"
        : props.status === "packed"
          ? "bg-blue-100 text-blue-700"
          : props.status === "accepted"
            ? "bg-indigo-100 text-indigo-700"
            : "bg-slate-100 text-slate-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${palette}`}>
      {props.status.replaceAll("_", " ")}
    </span>
  );
}
