import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../types";

// Regex được điều chỉnh để phù hợp với frontend validation
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,50}$/; // Đơn giản hóa để khớp với frontend
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const nameRegex = /^[a-zA-Z\sÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪửữựỲỴÝỶỸỳỵỷỹ]*$/;
const phoneRegex = /^[0-9]{10,11}$/;

const userSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      maxlength: [50, "Name cannot exceed 50 characters"],
      match: [nameRegex, "Name can only contain letters and spaces"],
      trim: true,
    },
    phone: {
      type: String,
      required: [
        function (this: User) {
          return !this.oauthId;
        },
        "Phone number is required for non-OAuth users",
      ],
      unique: true,
      sparse: true,
      match: [phoneRegex, "Phone number must be 10-11 digits"],
    },
    email: {
      type: String,
      required: [
        function (this: User) {
          return !this.oauthId;
        },
        "Email is required for non-OAuth users",
      ],
      unique: true,
      sparse: true,
      match: [emailRegex, "Invalid email format"],
      lowercase: true,
    },
    password: {
      type: String,
      required: [
        function (this: User) {
          return !this.oauthId;
        },
        "Password is required for non-OAuth users",
      ],
      minlength: [6, "Password must be at least 6 characters"],
      match: [
        passwordRegex,
        "Password must contain at least one letter and one number",
      ],
      select: false,
    },
    oauthProvider: {
      type: String,
      enum: {
        values: ["google", "facebook"],
        message: "OAuth provider must be google or facebook",
      },
    },
    oauthId: { 
      type: String, 
      unique: true, 
      sparse: true 
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin", "staff"],
        message: "Role must be one of: user, admin, staff",
      },
      default: "user",
    },
    address: {
      type: String,
      maxlength: [200, "Address cannot exceed 200 characters"],
    },
    avatar: {
      type: String,
      default: process.env.DEFAULT_AVATAR || "/uploads/avatars/default-avatar.jpg",
    },
    hobbies: { 
      type: String 
    },
    savedVouchers: [{ 
      type: Schema.Types.ObjectId, 
      ref: "Voucher" 
    }],
    resetPasswordToken: { 
      type: String, 
      select: false 
    },
    resetPasswordExpires: { 
      type: Date, 
      select: false 
    },
    isActive: { 
      type: Boolean, 
      default: true 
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
      }
    },
    toObject: { 
      virtuals: true,
      transform: function(doc, ret) {
        delete ret.password;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        return ret;
      }
    },
  }
);

// Index để tối ưu truy vấn
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ phone: 1 }, { unique: true, sparse: true });
userSchema.index({ oauthId: 1, oauthProvider: 1 });

// Hash mật khẩu trước khi lưu
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  
  try {
    // Tăng salt rounds để bảo mật tốt hơn
    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// So sánh mật khẩu
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Validation tùy chỉnh cho OAuth
userSchema.pre("validate", function (next) {
  if (this.oauthId && !this.oauthProvider) {
    this.invalidate("oauthProvider", "OAuth provider is required when oauthId is present");
  }
  if (this.oauthProvider && !this.oauthId) {
    this.invalidate("oauthId", "OAuth ID is required when oauthProvider is present");
  }
  next();
});

// Middleware để handle duplicate key errors
userSchema.post("save", function(error: any, doc: any, next: any) {
  if (error.name === 'MongoServerError' && error.code === 11000) {
    const field = Object.keys(error.keyPattern)[0];
    const customError = new Error(`${field} already exists`);
    customError.name = 'ValidationError';
    next(customError);
  } else {
    next(error);
  }
});

export default model<User>("User", userSchema);