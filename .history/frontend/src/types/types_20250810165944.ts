```typescript
export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
}

export interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status: 'available' | 'booked' | 'occupied';
  qrCode?: string;
}

export interface Booking {
  _id: string;
  userId: { _id: string; name: string; email: string; phone?: string };
  tableId: { _id: string; tableNumber: number; seatCount: number };
  seatCount: number;
  numberOfPeople: number;
  bookingDateTime: string;
  customerName: string;
  phoneNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

export interface ApiResponse {
  users?: User[];
  user?: User;
  tables?: Table[];
  bookings?: Booking[];
  booking?: Booking;
  message?: string;
}

export interface INote {
  date: Date;
  type: 'error' | 'reward';
  description: string;
}

export interface IAttendance {
  date: Date;
  status: 'present' | 'absent' | 'late';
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

export interface MenuItem {
  _id: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
  price: number;
  subtype: string;
}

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
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  voucherId?: { _id: string; code: string; discountPercentage: number };
  paymentStatus: 'pending' | 'paid' | 'refunded';
  note?: string;
}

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
```