import { Request, Response } from "express";
import { body, validationResult } from "express-validator";
import passport from "passport";
import { registerUser, loginUser, sendResetPassword, resetPassword } from "../services/authService";
import { generateToken } from "../utils/jwt";
import { User } from "../types";

// Validation middleware cho các route
const validateRegister = [
  body("name").trim().notEmpty().withMessage("Tên không được để trống"),
  body("email").isEmail().withMessage("Email không hợp lệ"),
  body("password")
    .isLength({ min: 6 }).withMessage("Mật khẩu phải có ít nhất 6 ký tự")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("Mật khẩu phải chứa ít nhất một chữ cái và một số"),
];

const validateLogin = [
  body("email").isEmail().withMessage("Email không hợp lệ"),
  body("password").notEmpty().withMessage("Mật khẩu không được để trống"),
];

const validateForgotPassword = [
  body("email").isEmail().withMessage("Email không hợp lệ"),
];

const validateResetPassword = [
  body("token").notEmpty().withMessage("Token không được để trống"),
  body("newPassword")
    .isLength({ min: 6 }).withMessage("Mật khẩu mới phải có ít nhất 6 ký tự")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("Mật khẩu mới phải chứa ít nhất một chữ cái và một số"),
];

// Đăng ký
export const register = [
  ...validateRegister,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password } = req.body;
      const { user, token } = await registerUser(name, email, password);
      return res.status(201).json({
        user: { id: user._id, name, email, role: user.role },
        token,
      });
    } catch (error: any) {
      if (error.message.includes("exists")) {
        return res.status(409).json({ message: "Email đã được sử dụng" });
      }
      return res.status(400).json({ message: "Đăng ký thất bại, vui lòng thử lại" });
    }
  },
];

// Đăng nhập
export const login = [
  ...validateLogin,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;
      const { user, token } = await loginUser(email, password);
      return res.json({
        user: { id: user._id, name: user.name, email, role: user.role },
        token,
      });
    } catch (error: any) {
      return res.status(401).json({ message: "Email hoặc mật khẩu không đúng" });
    }
  },
];

// Google Auth
export const googleAuth = passport.authenticate("google", { scope: ["profile", "email"] });

export const googleCallback = async (req: Request, res: Response) => {
  passport.authenticate("google", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      return res.redirect("/login?error=google_auth_failed");
    }
    const token = generateToken(user);
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email, role: user.role }))}`);
  })(req, res);
};

// Facebook Auth
export const facebookAuth = passport.authenticate("facebook", { scope: ["email"] });

export const facebookCallback = async (req: Request, res: Response) => {
  passport.authenticate("facebook", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      return res.redirect("/login?error=facebook_auth_failed");
    }
    const token = generateToken(user);
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email, role: user.role }))}`);
  })(req, res);
};

// Quên mật khẩu
export const forgotPassword = [
  ...validateForgotPassword,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;
      await sendResetPassword(email);
      return res.json({ message: "Đã gửi email đặt lại mật khẩu, vui lòng kiểm tra hộp thư" });
    } catch (error: any) {
      if (error.message.includes("not found")) {
        return res.status(404).json({ message: "Email không tồn tại" });
      }
      return res.status(500).json({ message: "Lỗi hệ thống, vui lòng thử lại sau" });
    }
  },
];

// Đặt lại mật khẩu
export const doResetPassword = [
  ...validateResetPassword,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { token, newPassword } = req.body;
      await resetPassword(token, newPassword);
      return res.json({ message: "Đặt lại mật khẩu thành công" });
    } catch (error: any) {
      if (error.message.includes("expired")) {
        return res.status(400).json({ message: "Token đã hết hạn" });
      }
      if (error.message.includes("invalid")) {
        return res.status(400).json({ message: "Token không hợp lệ" });
      }
      return res.status(400).json({ message: "Đặt lại mật khẩu thất bại" });
    }
  },
];