import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { allowedDashboardsForRole, canAccessDashboard } from "@/lib/roles";
import { DashboardRole } from "@/lib/types";

export async function getAccessContext() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, dashboards: [] as DashboardRole[] };
  }

  return {
    user,
    dashboards: allowedDashboardsForRole(user.role),
  };
}

export async function requireDashboardAccess(role: DashboardRole) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/");
  }

  if (!canAccessDashboard(user.role, role)) {
    redirect("/");
  }

  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/");
  }

  return user;
}
