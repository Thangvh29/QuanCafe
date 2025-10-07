import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// Định nghĩa regex cho mật khẩu: 8-50 ký tự, chứa ít nhất 1 số
const passwordRegex = /^(?=.*\d).{8,50}$/;
// Định nghĩa regex cho email
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;
// Định nghĩa regex cho tên: chỉ chữ cái, số, khoảng trắng
const nameRegex = /^[a-zA-Z0-9\s]*$/;
// Định nghĩa regex cho số điện thoại: 10-11 chữ số
const phoneRegex = /^[0-9]{10,11}$/;

const UserSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true,
      maxlength: [50, "Tên không được dài quá 50 ký tự"],
      match: [nameRegex, "Tên không được chứa ký tự đặc biệt"],
    },
    phone: {
      type: String,
      required: function () {
        return !this.googleId; // Chỉ bắt buộc nếu không có googleId
      },
      unique: true, // Số điện thoại là duy nhất
      match: [phoneRegex, "Số điện thoại phải có 10-11 chữ số"],
    },
    email: {
      type: String,
      required: function () {
        return !this.googleId; // Chỉ bắt buộc nếu không có googleId
      },
      unique: true,
      match: [emailRegex, "Email phải có định dạng example@domain.com"],
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      match: [
        passwordRegex,
        "Mật khẩu phải có 8-50 ký tự và chứa ít nhất 1 số",
      ],
    },
    googleId: { type: String, unique: true, sparse: true },
    facebookId: { type: String, unique: true, sparse: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    address: { type: String },
    avatar: {
      type: String,
      default:
        process.env.DEFAULT_AVATAR || "/uploads/avatars/default-avatar.jpg",
    },
    hobbies: { type: String },
    savedVouchers: [{ type: mongoose.Schema.Types.ObjectId, ref: "Voucher" }],
    resetPasswordToken: { 
      type: String, 
      select: false 
    },
    resetPasswordExpires: { 
      type: Date, 
      select: false 
    },
  },
  { timestamps: true }
);

// Hash mật khẩu trước khi lưu (áp dụng khi password được cập nhật)
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  if (!this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export default mongoose.model("User", UserSchema);