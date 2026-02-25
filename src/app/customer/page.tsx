import { CustomerHome } from "@/components/customer-home";
import { requireDashboardAccess } from "@/lib/access";

export default async function CustomerHomePage() {
  const user = await requireDashboardAccess("customer");
  const customerId = user.role === "admin" ? "usr_customer_1" : user.id;

  return <CustomerHome customerId={customerId} />;
}
