import mongoose, { Document, Schema } from 'mongoose';

export interface IVoucher extends Document {
  discountPercentage: number;
  expiryDate: Date;
  conditions: string;
  isActive: boolean;
  code: string;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
  usageCount: number; // thêm để track đã dùng bao nhiêu lần
}

const voucherSchema = new Schema<IVoucher>(
  {
    discountPercentage: {
      type: Number,
      required: true,
      min: [0, 'Phần trăm giảm giá không được âm'],
      max: [100, 'Phần trăm giảm giá không quá 100%']
    },
    expiryDate: {
      type: Date,
      required: [true, 'Ngày hết hạn là bắt buộc'],
      validate: {
        validator: function (value: Date) {
          return value.getTime() > Date.now();
        },
        message: 'Ngày hết hạn phải lớn hơn ngày hiện tại'
      }
    },
    conditions: {
      type: String,
      required: [true, 'Điều kiện áp dụng là bắt buộc'],
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    code: {
      type: String,
      required: [true, 'Mã voucher là bắt buộc'],
      unique: true,
      uppercase: true,
      match: [/^[A-Z0-9]{6,10}$/, 'Mã voucher phải từ 6-10 ký tự chữ hoa hoặc số']
    },
    maxDiscountAmount: {
      type: Number,
      min: [0, 'Số tiền giảm tối đa phải >= 0']
    },
    minOrderAmount: {
      type: Number,
      min: [0, 'Số tiền đơn hàng tối thiểu phải >= 0']
    },
    usageLimit: {
      type: Number,
      min: [1, 'Giới hạn sử dụng phải >= 1'],
      default: null // null = không giới hạn
    },
    usageCount: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Middleware: chuẩn hóa code trước khi lưu
voucherSchema.pre('save', function (next) {
  if (this.code) {
    this.code = this.code.toUpperCase();
  }
  next();
});

export default mongoose.model<IVoucher>('Voucher', voucherSchema);
