import { RequestHandler } from 'express';
import User from '../../models/User';

interface AuthRequest extends Request {
  user?: any; // Từ middleware protect
}

// Lấy danh sách tất cả người dùng
export const getAllUsers: RequestHandler = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    console.log('Users fetched:', users); // Debug
    res.status(200).json({ users }); // Trả về { users: [...] }
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách người dùng', error: (error as Error).message });
  }
};

// Lấy thông tin chi tiết của một người dùng
export const getUserById: RequestHandler = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404).json({ message: 'Người dùng không tồn tại' });
      return;
    }
    res.status(200).json({ user }); // Consistent with getAllUsers format
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy thông tin người dùng', error: (error as Error).message });
  }
};

// Tạo người dùng mới
export const createUser: RequestHandler = async (req, res) => {
  try {
    const { name, email, phone, role, password } = req.body;
    
    // Kiểm tra email đã tồn tại
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: 'Email đã tồn tại' });
      return;
    }

    const newUser = new User({
      name,
      email,
      phone,
      role: role || 'user',
      password: password || '123456' // Default password, should be hashed
    });

    const savedUser = await newUser.save();
    const userResponse = savedUser.toObject();
    delete userResponse.password; // Remove password from response

    res.status(201).json({ user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo người dùng', error: (error as Error).message });
  }
};

// Cập nhật thông tin người dùng
export const updateUser: RequestHandler = async (req, res) => {
  try {
    const { name, email, phone, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, role },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      res.status(404).json({ message: 'Người dùng không tồn tại' });
      return;
    }
    
    res.status(200).json({ user }); // Consistent format
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật thông tin người dùng', error: (error as Error).message });
  }
};

// Xóa người dùng
export const deleteUser: RequestHandler = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'Người dùng không tồn tại' });
      return;
    }
    res.status(200).json({ message: 'Người dùng đã được xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa người dùng', error: (error as Error).message });
  }
};