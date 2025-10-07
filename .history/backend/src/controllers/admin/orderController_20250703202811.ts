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