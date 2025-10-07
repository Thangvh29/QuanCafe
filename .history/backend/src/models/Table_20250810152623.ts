import mongoose, { Document, Schema } from 'mongoose';

interface ITable extends Document {
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status?: 'available' | 'booked' | 'occupied';
  qrCode?: string;
  qrScanLockUntil: Date;
}

const tableSchema = new Schema<ITable>({
  tableNumber: { type: Number, required: true, unique: true, min: 1 },
  seatCount: { type: Number, required: true, min: 1, max: 100 },
  image: { 
    type: String, 
    required: true, 
    match: /^\/Uploads\/.*\.(jpg|jpeg|png|gif|webp)$/,
    message: 'Đường dẫn ảnh không hợp lệ'
  },
  description: { type: String, required: true },
  position: { type: String, enum: ['Góc trái', 'Gần cửa', 'Giữa phòng'], required: true },
  status: { type: String, enum: ['available', 'booked', 'occupied'], default: 'available' },
  qrCode: { type: String, default: '' } // Lưu đường dẫn ảnh QR
}, { timestamps: true });

export default mongoose.model<ITable>('Table', tableSchema);