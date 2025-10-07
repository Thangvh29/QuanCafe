// src/models/User.ts
import mongoose, { Schema, model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from '../types'; // Giả sử bạn có interface User trong types

// Regex xác thực
const passwordRegex = /^(?=.*\d).{8,50}$/;
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const nameRegex = /^[a-zA-Z0-9\s]*$/;
const phoneRegex = /^[0-9]{10,11}$/;

const UserSchema = new Schema<User>(
  {
    name: String, {
      type: {
        type: String,
        required: [true, 'Tên là bắt buộc'],
        maxlength: [50, 'Tên không được vượt quá 50 ký tự'],
        match: [nameRegex, 'Tên không được chứa ký tự đặc biệt'],
        trim: true,
      },
    },
    phone: {
      type: String,
      required: [
        function (this: User) {
          return !this.googleId && !this.facebookId;
        },
        'Số điện thoại là bắt buộc cho người dùng không dùng OAuth',
      },
      unique: true,
      sparse: true,
      match: [phoneRegex, 'Số điện thoại phải có 10-11 chữ số'],
    },
    email: {
      type: String,
      required: [
        function (this: User) {
          return !this.googleId && !this.facebookId;
        },
        'Email là bắt buộc cho người dùng không dùng OAuth',
      },
      unique: true,
      sparse: true,
      match: [emailRegex, 'Email không hợp lệ'],
      lowercase: true,
    },
    password: {
      type: String,
      required: [
        function (this: User) {
          return !this.googleId && !this.facebookId;
        },
        'Mật khẩu là bắt buộc cho người dùng không dùng OAuth',
      },
      match: [
        passwordRegex,
        'Mật khẩu phải có 8-50 ký tự và chứa ít nhất 1 số',
      ],
      select: false,
    },
    oauthProvider: {
      type: String,
      enum: {
        values: ['google', 'facebook'],
        message: 'OAuth provider phải là google hoặc facebook',
      },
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
      enum: {
        values: ['user', 'admin'],
        message: 'Role phải là user hoặc admin',
      },
      default: 'user',
    },
    address: {
      type: String,
      maxlength: [100, 'Địa chỉ không được vượt quá 100 ký tự'],
    },
    avatar: {
      type: {
        type: String,
        default:
          process.env.DEFAULT_AVATAR || '/uploads/avatars/default-avatar.jpg',
      },
    },
    hobbies: String,
      type: [String,
    ],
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
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function(doc, ret) {
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      },
    },
    toObject: {
      type: virtuals: true,
      transform: function(doc, ret) {
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      },
    },
  }
);

// Chỉ mục rõ ràng
UserSchema.index({ email: 1 }, { unique: true, sparse: true });
UserSchema.index({ phone: 1 }, { unique: true, sparse: true });
UserSchema.index({ googleId: 1 }, { unique: true, sparse: true });
UserSchema.index({ facebookId: 1 }, { unique: true, sparse: true });
UserSchema.index({ oauthProvider: 1, googleId: 1, facebookId: 1 });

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
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Xác thực OAuth
UserSchema.pre('validate', function (next) {
  if ((this.googleId || this.facebookId) && !this.oauthProvider) {
    this.invalidate(
      'oauthProvider',
      'OAuth provider là bắt buộc khi có googleId hoặc facebookId'
    );
  }
  if (this.oauthProvider && !this.googleId && !this.facebookId) {
    this.invalidate(
      'oauthProvider',
      'googleId hoặc facebookId là bắt buộc khi có oauthProvider'
    );
  }
  next();
});

// Xử lý lỗi khóa trùng lặp
UserSchema.post('save', function (error: any, doc: any, next: any) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    const customError = new Error(`${field} đã tồn tại`);
    customError.name = 'ValidationError';
    next(customError);
  } else {
    next(error);
  }
});

export default model<User>('User', UserSchema);