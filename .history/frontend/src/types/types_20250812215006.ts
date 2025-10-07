// src/types/index.ts

// ===== User =====
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  address?: string;
  avatar?: string;
}

// ===== Table =====
export interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status: "available" | "booked" | "occupied";
  qrCode?: string;
}

// ===== Booking =====
export interface Booking {
  _id: string;
  userId: { _id: string; name: string; email: string; phone?: string };
  tableId: { _id: string; tableNumber: number; seatCount: number };
  seatCount: number;
  numberOfPeople: number;
  bookingDateTime: string;
  customerName: string;
  phoneNumber: string;
  status: "pending" | "confirmed" | "cancelled" | "completed";
}

// ===== API Response =====
export interface ApiResponse {
  users?: User[];
  user?: User;
  tables?: Table[];
  bookings?: Booking[];
  booking?: Booking;
  message?: string;
}

// ===== Personnel =====
export interface INote {
  date: Date;
  type: "error" | "reward";
  description: string;
}

export interface IAttendance {
  date: Date;
  status: "present" | "absent" | "late";
}

export interface Personnel {
  _id: string;
  name: string;
  hireDate: Date;
  attendance: IAttendance[];
  shift: string;
  resignationDate?: Date;
  role: string;
  isActive: boolean;
  salary?: number;
  notes: INote[];
  createdAt?: Date;
  updatedAt?: Date;
}

// ===== Menu Item =====
export interface MenuItem {
  _id: string;
  name: string;
  image: string;
  description: string;
  type: "beverage" | "topping" | "food";
  price: number;
  subtype: string;
}

// ===== Order =====
export interface OrderItem {
  item: MenuItem;
  quantity: number;
}

export interface Order {
  _id: string;
  tableNumber?: number;
  customerName: string;
  orderTime: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  voucherId?: { _id: string; code: string; discountPercentage: number };
  paymentStatus: "pending" | "paid" | "refunded";
  note?: string;
}

// ===== Voucher =====
export interface Voucher {
  _id: string;
  code: string;
  discountPercentage: number;
  expiryDate: string;
  conditions: string;
  isActive: boolean;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
}
export interface ShipOrderItem {
  item: MenuItem;
  quantity: number;
}

export interface ShipOrder {
  _id: string;
  orderId: string; // liên kết tới Order
  items: ShipOrderItem[];
  address: string;
  phoneNumber: string;
  status: "accepted" | "assigned" | "in_progress" | "delivering" | "success" | "failed";
  shippingTime: string;
  estimatedDeliveryTime?: string;
  createdAt: string;
  updatedAt: string;
}
// ===== Ship Order =====
export interface ShipOrderItem {
  item: MenuItem;
  quantity: number;
}

export interface ShipOrder {
  _id: string;
  orderId: Order; // liên kết tới Order (object đầy đủ)
  items?: ShipOrderItem[]; // đôi khi có thể không trả về items
  address: string;
  phoneNumber: string;
  status:
    | "accepted"
    | "assigned"
    | "in_progress"
    | "delivering"
    | "success"
    | "failed";
  shippingTime?: string;
  estimatedDeliveryTime?: string;
  deliveredAt?: string; // cần thêm vì bạn có dùng trong ShipHistory
  createdAt: string;
  updatedAt: string;
}