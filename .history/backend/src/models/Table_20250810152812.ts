import mongoose, { Document, Schema } from 'mongoose';

interface ITable extends Document {
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: 'Góc trái' | 'Gần cửa' | 'Giữa phòng';
  status: 'available' | 'booked' | 'occupied';
  qrCode: string;
  qrScanLockUntil?: Date; // Thời gian khóa khi khách quét QR
}

const tableSchema = new Schema<ITable>({
  tableNumber: { type: Number, required: true, unique: true, min: 1 },
  seatCount: { type: Number, required: true, min: 1, max: 100 },
  image: { 
    type: String, 
    required: true, 
    match: /^\/Uploads\/.*\.(jpg|jpeg|png|gif|webp)$/,
  },
  description: { type: String, required: true },
  position: { type: String, enum: ['Góc trái', 'Gần cửa', 'Giữa phòng'], required: true },
  status: { type: String, enum: ['available', 'booked', 'occupied'], default: 'available' },
  qrCode: { type: String, default: '' },
  qrScanLockUntil: { type: Date, default: null }, // Thêm field này
}, { timestamps: true });

export default mongoose.model<ITable>('Table', tableSchema);
