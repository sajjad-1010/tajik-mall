import { CourierDashboard } from "@/components/courier-dashboard";
import { requireDashboardAccess } from "@/lib/access";

export default async function CourierPage() {
  await requireDashboardAccess("courier");

  return <CourierDashboard />;
}
