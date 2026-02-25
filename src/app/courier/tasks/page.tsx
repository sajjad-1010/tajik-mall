import { CourierTaskFinder } from "@/components/courier-task-finder";
import { requireDashboardAccess } from "@/lib/access";

export default async function CourierTaskFinderPage() {
  await requireDashboardAccess("courier");

  return <CourierTaskFinder />;
}
