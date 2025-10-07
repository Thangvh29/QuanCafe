import mongoose, { Document, Schema } from 'mongoose';

interface IOrderItem {
  item: Schema.Types.ObjectId;
  quantity: number;
}

interface IOrder extends Document {
  userId?: Schema.Types.ObjectId; // Thêm: ref User, optional cho order không user
  tableNumber?: number; // Đổi thành optional
  customerName: string;
  orderTime: Date;
  items: IOrderItem[];
  totalAmount: number;
  status: string;
  voucherId?: Schema.Types.ObjectId;
  paymentStatus: string;
  note?: string; // Added note field
}

const orderSchema = new Schema<IOrder>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true }, // Thêm
  tableNumber: { type: Number, required: false, min: 1 }, // Đổi required thành false
  customerName: { type: String, required: true },
  orderTime: { type: Date, default: Date.now },
  items: [{ item: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true }, quantity: { type: Number, required: true, min: 1 } }],
  totalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' }, // Added 'confirmed' to enum
  voucherId: { type: Schema.Types.ObjectId, ref: 'Voucher', index: true },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
  note: { type: String, default: '' }, // Added note field to schema
}, { timestamps: true });

export default mongoose.model<IOrder>('Order', orderSchema);