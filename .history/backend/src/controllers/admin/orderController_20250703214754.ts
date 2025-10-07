import { RequestHandler } from "express";
import multer from 'multer';
import path from 'path';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
// Lên lịch xóa đơn hàng tự động (chạy mỗi ngày)
import { schedule } from 'node-cron';

const storage = multer.diskStorage({
    destination: '../../uploads/',
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
    },
  });
  
  const upload = multer({ storage });
  
  export const addMenuItem: RequestHandler = upload.single('image'), async (req, res) => {
    try {
      const { name, description, type, subtype } = req.body;
      const image = req.file ? `/uploads/${req.file.filename}` : '';
      const newItem = new MenuItem({ name, description, type, subtype, image });
      const savedItem = await newItem.save();
      res.status(201).json({ item: savedItem });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi thêm món', error: (error as Error).message });
    }
  };

// Lấy danh sách tất cả món
export const getMenu: RequestHandler = async (req, res) => {
  try {
    const items = await MenuItem.find().select('-__v');
    res.status(200).json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách món', error: (error as Error).message });
  }
};

// Thêm món mới
export const addMenuItem: RequestHandler = async (req, res) => {
  try {
    const { name, image, description, type } = req.body;
    if (!name || !image || !description || !type) {
      res.status(400).json({ message: 'Tất cả các trường là bắt buộc' });
      return;
    }

    const newItem = new MenuItem({ name, image, description, type });
    const savedItem = await newItem.save();
    res.status(201).json({ item: savedItem });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi thêm món', error: (error as Error).message });
  }
};

// Chỉnh sửa món
export const updateMenuItem: RequestHandler = async (req, res) => {
  try {
    const { name, image, description, type } = req.body;
    if (!name || !image || !description || !type) {
      res.status(400).json({ message: 'Tất cả các trường là bắt buộc' });
      return;
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, { name, image, description, type }, { new: true, runValidators: true }).select('-__v');
    if (!item) {
      res.status(404).json({ message: 'Món không tồn tại' });
      return;
    }
    res.status(200).json({ item });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật món', error: (error as Error).message });
  }
};

// Xóa món
export const deleteMenuItem: RequestHandler = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id).select('-__v');
    if (!item) {
      res.status(404).json({ message: 'Món không tồn tại' });
      return;
    }
    res.status(200).json({ message: 'Món đã được xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa món', error: (error as Error).message });
  }
};

// Lấy tất cả các đơn hàng
export const getOrders: RequestHandler = async (req, res) => {
  try {
    const orders = await Order.find().select('-__v');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách đơn hàng', error: (error as Error).message });
  }
};

// Cập nhật trạng thái đơn hàng
export const updateOrderStatus: RequestHandler = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'completed', 'cancelled'].includes(status)) {
      res.status(400).json({ message: 'Trạng thái không hợp lệ' });
      return;
    }

    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-__v');
    if (!order) {
      res.status(404).json({ message: 'Đơn hàng không tồn tại' });
      return;
    }
    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật trạng thái đơn hàng', error: (error as Error).message });
  }
};

// Xóa đơn hàng tự động sau 7 ngày
export const autoDeleteOldOrders: RequestHandler = async () => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await Order.deleteMany({ orderTime: { $lt: sevenDaysAgo }, status: 'completed' });
    console.log('Old orders deleted successfully');
  } catch (error) {
    console.error('Error auto-deleting old orders:', error);
  }
};


schedule('0 0 * * *', autoDeleteOldOrders); // Chạy lúc 00:00 hàng ngày

// Chỉnh sửa đơn hàng (nếu khách yêu cầu)
export const updateOrder: RequestHandler = async (req, res) => {
  try {
    const { tableNumber, customerName, items, totalAmount, voucherId, paymentStatus } = req.body;
    if (!tableNumber || !customerName || !items || !totalAmount) {
      res.status(400).json({ message: 'Các trường bắt buộc thiếu' });
      return;
    }

    const order = await Order.findByIdAndUpdate(req.params.id, {
      tableNumber,
      customerName,
      items,
      totalAmount,
      voucherId,
      paymentStatus
    }, { new: true, runValidators: true }).select('-__v');
    if (!order) {
      res.status(404).json({ message: 'Đơn hàng không tồn tại' });
      return;
    }
    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật đơn hàng', error: (error as Error).message });
  }
};