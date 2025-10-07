import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/authService";
import passport from "passport";
import { generateToken } from "../utils/jwt";
import { UserModel } from "../models/User";
import { User } from "../types";

//đăng ký
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const { user, token } = await registerUser(name, email, password);
    res.status(201).json({ user: { id: user._id, name, email, role: user.role }, token });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

//đăng nhập
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser(email, password);
    res.json({ user: { id: user._id, name: user.name, email, role: user.role }, token });
  } catch (error: any) {
    res.status(401).json({ message: error.message });
  }
};

export const googleAuth = passport.authenticate("google", { scope: ["profile", "email"] });

//liên kết google
export const googleCallback = async (req: Request, res: Response) => {
  passport.authenticate("google", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      return res.redirect("/login?error=google_auth_failed");
    }
    const token = generateToken(user);
    res.redirect(`/auth/success?token=${token}`);
  })(req, res);
};

export const facebookAuth = passport.authenticate("facebook", { scope: ["email"] });

//liên kết facebook
export const facebookCallback = async (req: Request, res: Response) => {
  passport.authenticate("facebook", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      return res.redirect("/login?error=facebook_auth_failed");
    }
    const token = generateToken(user);
    res.redirect(`/auth/success?token=${token}`);
  })(req, res);
};

// quên mật khẩu 
export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  try {
    await sendResetPassword(email);
    res.json({ message: "Đã gửi email đặt lại mật khẩu" });
  }catch{

  }
}
export const doResetPassword = async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;
  try {
    await resetPassword(token, newPassword);
    res.json({ message: "Đặt lại mật khẩu thành công" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};