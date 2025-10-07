import { Request, Response, NextFunction } from 'express';
import User, { User as UserInterface } from '../models/User';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { facebookAuth } from 'facebook-auth'; // Assume this is a library or custom implementation
import bcrypt from 'bcryptjs';
import { sendResetPasswordEmail } from '../services/emailService'; // Assume this exists

const googleClient = new OAuth2Client({
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  redirectUri: process.env.CALLBACK_URL,
});

export class UserController {
  // Register
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, phone, email, password, address, role = 'user' } = req.body;
      const userExists = await User.findOne({ $or: [{ email }, { phone }] });
      if (userExists) return res.status(400).json({ message: 'User already exists' });

      const user = new User({ name, phone, email, password, address, role });
      await user.save();
      res.status(201).json({ message: 'User registered successfully', user: { name, email, role } });
    } catch (error) {
      next(error);
    }
  }

  // Login
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { emailOrPhone, password } = req.body;
      const user = await User.findOne({ $or: [{ email: emailOrPhone }, { phone: emailOrPhone }] }).select('+password');
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN });
      res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      next(error);
    }
  }

  // Forgot Password
  static async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });

      const resetToken = crypto.randomBytes(20).toString('hex');
      user.resetPasswordToken = resetToken;
      user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour
      await user.save();

      await sendResetPasswordEmail(user.email, `${process.env.CLIENT_URL}/reset-password/${resetToken}`);
      res.json({ message: 'Reset password email sent' });
    } catch (error) {
      next(error);
    }
  }

  // Reset Password
  static async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { token } = req.params;
      const { password } = req.body;
      const user = await User.findOne({
        resetPasswordToken: token,
        resetPasswordExpires: { $gt: Date.now() },
      });
      if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

      user.password = password;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      res.json({ message: 'Password reset successful' });
    } catch (error) {
      next(error);
    }
  }

  // Google OAuth Login/Register
  static async googleAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const { code } = req.body;
      const { tokens } = await googleClient.getToken(code);
      const ticket = await googleClient.verifyIdToken({
        idToken: tokens.id_token,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload?.email) throw new Error('No email found');

      let user = await User.findOne({ email: payload.email });
      if (!user) {
        user = new User({
          name: payload.name,
          email: payload.email,
          googleId: payload.sub,
          role: 'user',
        });
        await user.save();
      } else if (!user.googleId) {
        user.googleId = payload.sub;
        await user.save();
      }
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN });
      res.json({ token, user: { name: user.name, email: user.email, role: user.role } });
    } catch (error) {
      next(error);
    }
  }

  // Facebook OAuth Login/Register
  static async facebookAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const { accessToken, userID } = req.body;
      const profile = await facebookAuth.getProfile(accessToken, userID);
      let user = await User.findOne({ facebookId: userID });
      if (!user) {
        user = new User({
          name: profile.name,
          facebookId: userID,
          role: 'user',
        });
        await user.save();
      }
      const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN });
      res.json({ token, user: { name: user.name, role: user.role } });
    } catch (error) {
      next(error);
    }
  }

  // View Profile
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await User.findById(req.user?.id).select('-password -resetPasswordToken -resetPasswordExpires');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
    } catch (error) {
      next(error);
    }
  }

  // Edit Profile
  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, phone, email, address, avatar } = req.body;
      const user = await User.findById(req.user?.id);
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