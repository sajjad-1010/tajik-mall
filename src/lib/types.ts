export type AppRole = "customer" | "vendor" | "courier";

export type OrderStatus =
  | "pending"
  | "accepted"
  | "packed"
  | "out_for_delivery"
  | "delivered";

export type Order = {
  id: string;
  productName: string;
  customerId: string;
  vendorId: string;
  courierId: string;
  status: OrderStatus;
  amount: number;
};
