import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../types";

// Regex cải tiến
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,50}$/;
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
      trim: true, // Loại bỏ khoảng trắng thừa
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
      sparse: true, // Chỉ lập index cho giá trị tồn tại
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
      match: [emailRegex, "Invalid email format (e.g., example@domain.com)"],
      lowercase: true, // Chuẩn hóa email
    },
    password: {
      type: String,
      required: [
        function (this: User) {
          return !this.oauthId;
        },
        "Password is required for non-OAuth users",
      ],
      match: [
        passwordRegex,
        "Password must be 8-50 characters, including at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)",
      ],
      select: false, // Không trả về password mặc định
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin", "staff"],
        message: "Role must be one of: user, admin, staff",
      },
      default: "user",
    },
    oauthProvider: {
      type: String,
      enum: {
        values: ["google", "facebook"],
        message: "OAuth provider must be google or facebook",
      },
    },
    oauthId: { type: String },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    isActive: {
      type: Boolean,
      default: true, // Trạng thái tài khoản
    },
    avatar: {
      type: String,
      default: "", // Hỗ trợ ảnh đại diện
    },
    address: {
      type: String,
      maxlength: [200, "Address cannot exceed 200 characters"],
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt, updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index để tối ưu truy vấn
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ phone: 1 }, { unique: true, sparse: true });
userSchema.index({ oauthId: 1, oauthProvider: 1 });

// Băm mật khẩu trước khi lưu
userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// So sánh mật khẩu
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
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

export const UserModel = model<User>("User", userSchema);