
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
export interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  position: string;
  description: string;
  image?: string;
  status: 'available' | 'booked' | 'occupied';
  qrCode?: string;
}

export interface Booking {
  _id: string;
  userId: string;
  tableId: Table | string;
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
