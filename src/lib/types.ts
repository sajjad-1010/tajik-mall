export type AppRole = "customer" | "vendor" | "courier" | "admin";

export type DashboardRole = "customer" | "vendor" | "courier";

export type OrderStatus =
  | "pending"
  | "accepted"
  | "packed"
  | "out_for_delivery"
  | "delivered";

export type PaymentStatus = "pending" | "mock_paid" | "mock_failed";

export type DeliveryLocation = {
  name: string;
  line1: string;
  city: string;
  postalCode: string;
  phone: string;
  lat: number | null;
  lng: number | null;
};

export type OrderMilestone =
  | "vendor_handover"
  | "courier_pickup"
  | "courier_dropoff"
  | "customer_received";

export type OrderConfirmations = {
  vendorHandoverConfirmedAt: number | null;
  courierPickupConfirmedAt: number | null;
  courierDropoffConfirmedAt: number | null;
  customerReceivedConfirmedAt: number | null;
};

export type Order = {
  id: string;
  productName: string;
  productImageUrl: string;
  customerId: string;
  vendorId: string;
  courierId: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  amount: number;
  pickupLocation: DeliveryLocation | null;
  dropoffLocation: DeliveryLocation | null;
  confirmations: OrderConfirmations;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
};

export type ProductCategory = "food" | "home" | "general";

export type Product = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  category: ProductCategory;
  price: number;
  stock: number;
  vendorId: string;
  vendorName: string;
};

export type Address = {
  id: string;
  label: string;
  line1: string;
  city: string;
  postalCode: string;
  phone: string;
  lat: number | null;
  lng: number | null;
};

export type CreateOrderItemInput = {
  productId: string;
  quantity: number;
};
