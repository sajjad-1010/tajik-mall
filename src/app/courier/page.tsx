import { RoleDashboard } from "@/components/role-dashboard";

export default function CourierPage() {
  return (
    <RoleDashboard
      role="courier"
      title="Courier Dashboard"
      endpoint="/api/courier/deliveries"
    />
  );
}
