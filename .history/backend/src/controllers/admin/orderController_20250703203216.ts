import { RequestHandler } from "express";
import Oder from '../../models/Order';
import MenuItem from '../../models/MenuItem';

//lấy danh sách tất cả đơn hàng
export const getMenu: RequestHandler = async (req, res) => {
    try {
      const items = await MenuItem.find().select('-__v');
      res.status(200).json({ items });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi lấy danh sách món', error: (error as Error).message });
    }
};

//thêm món mới 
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

//chỉnh sửa món


//xóa món

//lấy tất cả các oders
export const getOrders: RequestHandler = async (req, res) => {
    try {
      const orders = await Order.find().select('-__v');
      res.status(200).json({ orders });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi lấy danh sách đơn hàng', error: (error as Error).message });
    }
};

//cập nhật trạng thái orders
export const updateOrderStatus: RequestHandler = async (req, res) => {
    try {
      const { status } = req.body;
      if (!['pending', 'in_progress', 'completed'].includes(status)) {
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

  //xóa oders và tự động xóa sau 7 ngày


//chỉnh sửa oders (*nếu khách hàng yêu cầu