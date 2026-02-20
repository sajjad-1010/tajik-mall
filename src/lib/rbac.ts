import { NextRequest } from "next/server";

import { AppRole } from "@/lib/types";

type AllowedRole = AppRole | "guest";

const validRoles: AppRole[] = ["customer", "vendor", "courier"];

const defaultUserByRole: Record<AppRole, string> = {
  customer: "cus-001",
  vendor: "ven-001",
  courier: "cou-001",
};

export function getRoleFromRequest(request: NextRequest): AllowedRole {
  const role = request.headers.get("x-role");
  if (!role || !validRoles.includes(role as AppRole)) {
    return "guest";
  }

  return role as AppRole;
}

export function getUserIdFromRequest(request: NextRequest, role: AppRole) {
  return request.headers.get("x-user-id") || defaultUserByRole[role];
}

export function hasRole(request: NextRequest, expectedRole: AppRole) {
  return getRoleFromRequest(request) === expectedRole;
}
