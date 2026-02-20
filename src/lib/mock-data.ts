import { Order } from "@/lib/types";

const orderStore: Order[] = [
  {
    id: "ord-1001",
    productName: "Wireless Mouse",
    customerId: "cus-001",
    vendorId: "ven-001",
    courierId: "cou-001",
    status: "pending",
    amount: 49,
  },
  {
    id: "ord-1002",
    productName: "Mechanical Keyboard",
    customerId: "cus-001",
    vendorId: "ven-001",
    courierId: "cou-002",
    status: "packed",
    amount: 99,
  },
  {
    id: "ord-1003",
    productName: "27-inch Monitor",
    customerId: "cus-002",
    vendorId: "ven-002",
    courierId: "cou-001",
    status: "out_for_delivery",
    amount: 299,
  },
];

export function getOrders() {
  return orderStore;
}

export function getCustomerOrders(customerId: string) {
  return orderStore.filter((order) => order.customerId === customerId);
}

export function getVendorOrders(vendorId: string) {
  return orderStore.filter((order) => order.vendorId === vendorId);
}

export function getCourierOrders(courierId: string) {
  return orderStore.filter((order) => order.courierId === courierId);
}

export function updateOrderStatus(orderId: string, status: Order["status"]) {
  const order = orderStore.find((item) => item.id === orderId);
  if (!order) {
    return null;
  }

  order.status = status;
  return order;
}
