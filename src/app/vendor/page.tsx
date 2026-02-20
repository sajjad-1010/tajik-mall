import { RoleDashboard } from "@/components/role-dashboard";

export default function VendorPage() {
  return (
    <RoleDashboard
      role="vendor"
      title="Vendor Dashboard"
      endpoint="/api/vendor/orders"
    />
  );
}
