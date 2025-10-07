// models/Table.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITable extends Document {
  tableNumber: number;
  seatCount: number;
  position?: string;
  description?: string;
  image?: string;
  qrCode?: string;
  status: 'available' | 'occupied' | 'booked';
  qrScanLockUntil?: Date | null;
  lockedBy?: Types.ObjectId | null; // <-- mới
}

const TableSchema = new Schema<ITable>({
  tableNumber: { type: Number, required: true, unique: true },
  seatCount: { type: Number, required: true },
  position: String,
  description: String,
  image: String,
  qrCode: String,
  status: { type: String, enum: ['available', 'occupied', 'booked'], default: 'available' },
  qrScanLockUntil: { type: Date, default: null },
  lockedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null } // <-- mới
}, { timestamps: true });

export default mongoose.model<ITable>('Table', TableSchema);
