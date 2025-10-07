// src/models/User.ts
import mongoose, { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';

// Định nghĩa interface cho User
export interface User {
  name: string;
  phone?: string;
  email?: string;
  password?: string;
  address?: string;
  avatar?: string;
  savedVouchers?: mongoose.Types.ObjectId[];
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  googleId?: string;
  facebookId?: string;
  role: 'admin' | 'user' | 'guest';
  isActive?: boolean; // Thêm để kiểm soát trạng thái (đặc biệt cho guest)
}

// Regex xác thực
const passwordRegex = /^(?=.*\d).{8,50}$/; // 8-50 ký tự, chứa ít nhất 1 số
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/; // Email hợp lệ với nhiều TLD
const phoneRegex = /^[0-9]{10,11}$/; // 10-11 chữ số
const nameRegex = /^[a-zA-Z\sÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪửữựỲỴÝỶỸỳỵỷỹ]*$/; // Chữ cái và dấu tiếng Việt

const UserSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: [true, 'Tên là bắt buộc'],
      maxlength: [50, 'Tên không được vượt quá 50 ký tự'],
      match: [nameRegex, 'Tên chỉ được chứa chữ cái và khoảng trắng'],
      trim: true,
    },
    phone: {
      type: String,
      required: [
        function (this: User) {
          return this.role !== 'guest' && !this.googleId && !this.facebookId;
        },
        'Số điện thoại là bắt buộc cho admin/user không dùng OAuth',
      ],
      unique: true,
      sparse: true,
      match: [phoneRegex, 'Số điện thoại phải có 10-11 chữ số'],
    },
    email: {
      type: String,
      required: [
        function (this: User) {
          return this.role !== 'guest' && !this.googleId && !this.facebookId;
        },
        'Email là bắt buộc cho admin/user không dùng OAuth',
      ],
      unique: true,
      sparse: true,
      match: [emailRegex, 'Email không hợp lệ'],
      lowercase: true,
    },
    password: {
      type: String,
      required: [
        function (this: User) {
          return this.role !== 'guest' && !this.googleId && !this.facebookId;
        },
        'Mật khẩu là bắt buộc cho admin/user không dùng OAuth',
      ],
      match: [
        passwordRegex,
        'Mật khẩu phải có 8-50 ký tự và chứa ít nhất 1 số',
      ],
      select: false,
    },
    address: {
      type: String,
      maxlength: [200, 'Địa chỉ không được vượt quá 200 ký tự'],
      required: [
        function (this: User) {
          return this.role !== 'guest';
        },
        'Địa chỉ là bắt buộc cho admin/user',
      ],
    },
    avatar: {
      type: String,
      default: '/uploads/avatars/default-avatar.jpg',
    },
    savedVouchers: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Voucher',
      },
    ],
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    facebookId: {
      type: String,
      unique: true,
      sparse: true,
    },
    role: {
      type: String,
      enum: ['admin', 'user', 'guest'],
      default: 'user',
      required: [true, 'Role là bắt buộc'],
    },
    isActive: {
      type: Boolean,
      default: true,
      required: [function (this: User) {
        return this.role === 'guest';
      }, 'Trạng thái isActive là bắt buộc cho guest'],
    },
  },
  {
    timestamps: true,
  }
);

// Hash mật khẩu trước khi lưu
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// So sánh mật khẩu
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Định nghĩa chỉ mục
UserSchema.index({ email: 1 }, { unique: true, sparse: true });
UserSchema.index({ phone: 1 }, { unique: true, sparse: true });
UserSchema.index({ googleId: 1 }, { unique: true, sparse: true });
UserSchema.index({ facebookId: 1 }, { unique: true, sparse: true });

// Middleware xác thực vai trò
UserSchema.pre('save', function (next) {
  if (this.role === 'guest') {
    this.password = undefined; // Guest không cần mật khẩu
    this.email = undefined; // Guest không cần email
    this.phone = undefined; // Guest không cần số điện thoại
    this.googleId = undefined; // Guest không dùng OAuth
    this.facebookId = undefined; // Guest không dùng OAuth
    this.isActive = this.isActive !== undefined ? this.isActive : true; // Đảm bảo trạng thái
  }
  next();
});

export default model<User>('User', UserSchema);