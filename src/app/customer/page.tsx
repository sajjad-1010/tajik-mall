import { RoleDashboard } from "@/components/role-dashboard";

export default function CustomerPage() {
  return (
    <RoleDashboard
      role="customer"
      title="Customer Dashboard"
      endpoint="/api/customer/orders"
    />
  );
}
