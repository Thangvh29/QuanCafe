import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import User from '../../models/User';
import bcrypt from 'bcryptjs';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import { unlink } from 'fs/promises';

interface AuthRequest extends Request {
  user?: any; // Từ middleware protect
  body: {
    name?: string;
    email?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
  };
}

// Cấu hình multer cho upload avatar
const uploadDir = path.join(__dirname, '..', '..', 'Uploads', 'avatars');
const storage: StorageEngine = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Giới hạn 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Định dạng ảnh không hợp lệ. Chỉ chấp nhận JPEG, PNG, GIF, hoặc WEBP'), false);
    }
  },
});

// Lấy thông tin cá nhân của người dùng hiện tại
export const getUserProfile: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) {
    console.log('getUserProfile - No user in req.user');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  // Truy vấn MongoDB để lấy thông tin người dùng đầy đủ
  const user = await User.findById(req.user._id).select('-password -passwordResetToken -passwordResetExpires');
  if (!user) {
    console.log('getUserProfile - User not found for ID:', req.user._id);
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  console.log('getUserProfile - Returning user:', {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });

  res.status(200).json({
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
});

// Cập nhật thông tin cá nhân
export const updateUserProfile: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) {
    console.log('updateUserProfile - No user in req.user');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    console.log('updateUserProfile - User not found for ID:', req.user._id);
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  const { name, email, phone } = req.body;
  if (name) user.name = name;
  if (email) user.email = email;
  if (phone) user.phone = phone;

  const updatedUser = await user.save();
  console.log('updateUserProfile - Updated user:', {
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    phone: updatedUser.phone,
  });

  res.status(200).json({
    user: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    },
  });
});

// Cập nhật mật khẩu
export const changePassword: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!req.user) {
    console.log('changePassword - No user in req.user');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    console.log('changePassword - User not found for ID:', req.user._id);
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    return;
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  await user.save();

  res.status(200).json({ message: 'Mật khẩu đã được thay đổi thành công' });
});

// Cập nhật avatar
export const updateAvatar: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('updateAvatar - No user in req.user');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  upload.single('avatar')(req, res, async (err: any) => {
    if (err) {
      console.error('updateAvatar - Multer error:', err.message);
      res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      return;
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      console.log('updateAvatar - User not found for ID:', req.user._id);
      res.status(404).json({ message: 'Người dùng không tồn tại' });
      return;
    }

    if (!req.file) {
      console.log('updateAvatar - No file uploaded');
      res.status(400).json({ message: 'Hình ảnh là bắt buộc' });
      return;
    }

    // Xóa avatar cũ nếu có
    if (user.avatar) {
      const oldAvatarPath = path.join(__dirname, '..', '..', 'Uploads', 'avatars', path.basename(user.avatar));
      try {
        await unlink(oldAvatarPath);
      } catch (unlinkError) {
        console.error('updateAvatar - Error deleting old avatar:', unlinkError);
      }
    }

    // Lưu đường dẫn avatar mới
    user.avatar = `/uploads/avatars/${req.file.filename}`;
    const updatedUser = await user.save();

    console.log('updateAvatar - Updated user:', {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      avatar: updatedUser.avatar,
    });

    res.status(200).json({
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  });
});

// Thay đổi mật khẩu
export const changePassword: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400).json({ message: 'Mật khẩu hiện tại và mật khẩu mới là bắt buộc' });
    return;
  }

  if (newPassword.length < 8) {
    res.status(400).json({ message: 'Mật khẩu mới phải dài ít nhất 8 ký tự' });
    return;
  }

  const user = await User.findById(req.user._id);
  if (!user || !user.password) {
    res.status(400).json({ message: 'Không thể thay đổi mật khẩu cho tài khoản này' });
    return;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    res.status(400).json({ message: 'Mật khẩu hiện tại không đúng' });
    return;
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  await user.save();

  res.status(200).json({ message: 'Mật khẩu đã được thay đổi thành công' });
});

// Cập nhật avatar
export const updateAvatar: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  upload.single('avatar')(req, res, async (err: any) => {
    if (err) {
      res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      return;
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'Người dùng không tồn tại' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ message: 'Hình ảnh là bắt buộc' });
      return;
    }

    // Xóa avatar cũ nếu có
    if (user.avatar) {
      const oldAvatarPath = path.join(__dirname, '..', '..', 'Uploads', 'avatars', path.basename(user.avatar));
      try {
        await unlink(oldAvatarPath);
      } catch (unlinkError) {
        console.error('Lỗi khi xóa avatar cũ:', unlinkError);
      }
    }

    // Lưu đường dẫn avatar mới
    user.avatar = `/uploads/avatars/${req.file.filename}`;
    const updatedUser = await user.save();

    res.status(200).json({
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    });
  });
});