import mongoose, { Document, Schema } from 'mongoose';

interface IVoucher extends Document {
  discountPercentage: number;
  expiryDate: Date;
  conditions: string;
  isActive: boolean;
  code: string;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
}

const voucherSchema = new Schema<IVoucher>({
  discountPercentage: { type: Number, required: true, min: 0, max: 100 },
  expiryDate: { type: Date, required: true },
  conditions: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  code: { type: String, required: true, unique: true, match: /^[A-Z0-9]{6,10}$/ },
  maxDiscountAmount: { type: Number, min: 0 },
  minOrderAmount: { type: Number, min: 0 },
  usageLimit: { type: Number, min: 1 }
}, { timestamps: true });

export default mongoose.model<IVoucher>('Voucher', voucherSchema);