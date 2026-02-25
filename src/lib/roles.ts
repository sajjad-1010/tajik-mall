import { AppRole, DashboardRole, OrderStatus, PaymentStatus } from "@/lib/types";

export const DASHBOARD_ROLES: DashboardRole[] = ["customer", "vendor", "courier"];

export function isAppRole(value: string): value is AppRole {
  return value === "customer" || value === "vendor" || value === "courier" || value === "admin";
}

export function allowedDashboardsForRole(role: AppRole): DashboardRole[] {
  if (role === "admin") {
    return DASHBOARD_ROLES;
  }

  return [role];
}

export function canAccessDashboard(userRole: AppRole, dashboardRole: DashboardRole) {
  return userRole === "admin" || userRole === dashboardRole;
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (
    value === "pending" ||
    value === "accepted" ||
    value === "packed" ||
    value === "out_for_delivery" ||
    value === "delivered"
  );
}

export function isPaymentStatus(value: string): value is PaymentStatus {
  return value === "pending" || value === "mock_paid" || value === "mock_failed";
}
