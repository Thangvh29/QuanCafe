import { Request, Response, NextFunction } from 'express';
import User, { User as UserInterface } from '../models/User';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { facebookAuth } from 'facebook-auth';
import bcrypt from 'bcryptjs';
import { sendResetPasswordEmail } from '../services/emailService';
import { randomBytes } from 'crypto';

const googleClient = new OAuth2Client({
  clientId: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  redirectUri: process.env.CALLBACK_URL!,
});

export class UserController {
  // [Previous methods remain similar, updated where applicable]

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { emailOrPhone, password } = req.body;
      const user = await User.findOne({ $or: [{ email: emailOrPhone }, { phone: emailOrPhone }] }).select('+password');
      if (!user || !(await (user as any).comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN! });
      res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });

      const resetToken = randomBytes(20).toString('hex');
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = new Date(Date.now() + 3600000);
      await user.save();

      await sendResetPasswordEmail(user.email, `${process.env.CLIENT_URL}/reset-password/${resetToken}`);
      res.json({ message: 'Reset password email sent' });
    } catch (error) {
      next(error);
    }
  }

  // [Other methods updated similarly, replace `id` with `_id`]
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await User.findById(req.user?._id).select('-password -resetPasswordToken -resetPasswordExpires');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, phone, email, address, avatar } = req.body;
      const user = await User.findById(req.user?._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.email = email || user.email;
      user.address = address || user.address;
      user.avatar = avatar || user.avatar;
      await user.save();
      res.json({ message: 'Profile updated successfully', user });
    } catch (error) {
      next(error);
    }
  }
}

export default UserController;