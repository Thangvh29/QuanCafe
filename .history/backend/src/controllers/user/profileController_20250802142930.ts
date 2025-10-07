import { Request, Response, NextFunction } from 'express';
import User, { IUser } from '../../models/User';
import asyncHandler from 'express-async-handler';
import { validationResult } from 'express-validator';
import { unlink } from 'fs/promises';
import path from 'path';

// Get user profile
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user?._id).select('-password -passwordResetToken -passwordResetExpires');
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  });
});

// Update user profile
export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array()[0].msg);
  }

  const { name, email, phone } = req.body;

  const user = await User.findById(req.user?._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Check if email is already in use by another user
  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      res.status(400);
      throw new Error('Email is already in use');
    }
  }

  // Check if phone is already in use by another user
  if (phone && phone !== user.phone) {
    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      res.status(400);
      throw new Error('Phone number is already in use');
    }
  }

  user.name = name || user.name;
  user.email = email || user.email;
  user.phone = phone || user.phone;

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    data: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt
    }
  });
});

// Update user avatar
export const updateAvatar = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user?._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Check if file is uploaded
  if (!req.file) {
    res.status(400);
    throw new Error('No avatar image uploaded');
  }

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(req.file.mimetype)) {
    await unlink(req.file.path); // Delete invalid file
    res.status(400);
    throw new Error('Invalid image format. Only JPEG, PNG, GIF, or WEBP allowed');
  }

  // Delete old avatar if exists
  if (user.avatar) {
    const oldAvatarPath = path.join(__dirname, '..', '..', 'uploads', 'avatars', path.basename(user.avatar));
    try {
      await unlink(oldAvatarPath);
    } catch (err) {
      console.error('Error deleting old avatar:', err);
    }
  }

  // Save new avatar path
  user.avatar = `/uploads/avatars/${req.file.filename}`;
  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    data: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt
    }
  });
});