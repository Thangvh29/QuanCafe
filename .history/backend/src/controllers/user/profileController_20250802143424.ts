import { RequestHandler } from 'express';
import User from '../../models/User';
import { AuthRequest } from '../../types/types';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import { unlink } from 'fs/promises';

// Cấu hình multer cho upload avatar
const uploadDir = path.join(__dirname, '..', '..', 'uploads', 'avatars');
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

// Lấy thông tin cá nhân
export const getProfile: RequestHandler = async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?._id).select('-password -passwordResetToken -passwordResetExpires');
    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }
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
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy thông tin cá nhân', error: (error as Error).message });
  }
};

// Cập nhật thông tin cá nhân
export const updateProfile: RequestHandler = async (req: AuthRequest, res) => {
  try {
    const { name, email, phone } = req.body;

    const user = await User.findById(req.user?._id);
    if (!user) {
      return res.status(404).json({ message: 'Người dùng không tồn tại' });
    }

    // Kiểm tra email trùng
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email đã tồn tại' });
      }
    }

    // Kiểm tra phone trùng
    if (phone && phone !== user.phone) {
      const phoneExists = await User.findOne({ phone });
      if (phoneExists) {
        return res.status(400).json({ message: 'Số điện thoại đã tồn tại' });
      }
    }

    // Cập nhật các trường
    user.name = name || user.name;
    user.email = email || user.email;
    user.phone = phone || user.phone;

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
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật thông tin cá nhân', error: (error as Error).message });
  }
};

// Cập nhật avatar
export const updateAvatar: RequestHandler = async (req: AuthRequest, res) => {
  try {
    upload.single('avatar')(req, res, async (err: any) => {
      if (err) {
        return res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      }

      const user = await User.findById(req.user?._id);
      if (!user) {
        return res.status(404).json({ message: 'Người dùng không tồn tại' });
      }

      if (!req.file) {
        return res.status(400).json({ message: 'Hình ảnh là bắt buộc' });
      }

      // Xóa avatar cũ nếu có
      if (user.avatar) {
        const oldAvatarPath = path.join(__dirname, '..', '..', 'uploads', 'avatars', path.basename(user.avatar));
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
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật avatar', error: (error as Error).message });
  }
};