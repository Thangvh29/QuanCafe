import { RequestHandler } from "express";
import multer, { StorageEngine } from 'multer';
import path from 'path';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import { schedule } from 'node-cron';
import { Request, Response } from 'express';

// Đảm bảo thư mục uploads tồn tại
const uploadDir = path.join(__dirname, '..', '..', 'Uploads'); 
console.log('Upload directory:', path.resolve(uploadDir));

const storage: StorageEngine = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

// Lấy danh sách đơn hàng hôm nay
export const getTodayOrders: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const orders = await Order.find({ orderTime: { $gte: today } }).select('-__v');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy đơn hàng hôm nay', error: (error as Error).message });
  }
};

// Lấy lịch sử đơn hàng (7 ngày trước)
export const getHistoryOrders: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const orders = await Order.find({ orderTime: { $lt: sevenDaysAgo } }).select('-__v');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy lịch sử đơn hàng', error: (error as Error).message });
  }
};

// Lấy danh sách tất cả món
export const getMenu: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const items = await MenuItem.find().select('-__v');
    res.status(200).json({ items });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách món', error: (error as Error).message });
  }
};

// Thêm món mới
export const addMenuItem: RequestHandler = async (req: Request, res: Response, next: any) => {
  try {
    upload.single('image')(req, res, async (err: any) => {
      if (err) {
        console.error('Upload error:', err);
        return res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      }
      const { name, description, type, subtype, price } = req.body;
      if (!req.file) {
        return res.status(400).json({ message: 'Hình ảnh là bắt buộc' });
      }
      const image = `/uploads/${req.file.filename}`;
      console.log('Request data:', { name, description, type, subtype, price, image });
      if (!name || !description || !type || !subtype || !price) {
        return res.status(400).json({ message: 'Tất cả các trường là bắt buộc' });
      }
      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: 'Giá phải là số không âm' });
      }
      const newItem = new MenuItem({ name, description, type, subtype, price: parsedPrice, image });
      try {
        const savedItem = await newItem.save();
        res.status(201).json({ item: savedItem });
      } catch (saveErr) {
        console.error('Save error:', saveErr);
        res.status(500).json({ message: 'Lỗi khi lưu món', error: (saveErr as Error).message });
      }
    });
  } catch (error) {
    console.error('General error:', error);
    res.status(500).json({ message: 'Lỗi khi thêm món', error: (error as Error).message });
  }
};

// Chỉnh sửa món
export const updateMenuItem: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    upload.single('image')(req, res, async (err: any) => {
      if (err) {
        console.error('Upload error:', err);
        return res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      }
      const { name, description, type, subtype, price, image: imageUrl } = req.body;
      console.log('Update data:', { name, description, type, subtype, price, imageUrl, file: req.file?.filename });
      if (!name || !description || !type || !subtype || price === undefined) {
        return res.status(400).json({ message: 'Tất cả các trường là bắt buộc trừ hình ảnh' });
      }
      const parsedPrice = parseFloat(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({ message: 'Giá phải là số không âm' });
      }
      const updatedImage = req.file ? `/uploads/${req.file.filename}` : imageUrl || '';
      const item = await MenuItem.findByIdAndUpdate(
        req.params.id,
        { name, description, type, subtype, price: parsedPrice, image: updatedImage },
        { new: true, runValidators: true }
      ).select('-__v');
      if (!item) {
        return res.status(404).json({ message: 'Món không tồn tại' });
      }
      res.status(200).json({ item });
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật món', error: (error as Error).message });
  }
};

// Xóa món
export const deleteMenuItem: RequestHandler = async (req: Request, res: Response): Promise<void> => {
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

// Lấy tất cả các đơn hàng (không lọc)
export const getOrders: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = await Order.find().select('-__v');
    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách đơn hàng', error: (error as Error).message });
  }
};

// Cập nhật trạng thái đơn hàng
export const updateOrderStatus: RequestHandler = async (req: Request, res: Response): Promise<void> => {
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
const autoDeleteOldOrders = async () => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await Order.deleteMany({ orderTime: { $lt: sevenDaysAgo }, status: 'completed' });
    console.log('Old orders deleted successfully');
  } catch (error) {
    console.error('Error auto-deleting old orders:', error);
  }
};

schedule('0 0 * * *', autoDeleteOldOrders); // Chạy lúc 00:00 hàng ngày

// Chỉnh sửa đơn hàng
export const updateOrder: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tableNumber, customerName, items, totalAmount, voucherId, paymentStatus } = req.body;
    if (!customerName || !items || !totalAmount) {
      res.status(400).json({ message: 'Các trường customerName, items, totalAmount là bắt buộc' });
      return;
    }
    // Validate items
    for (const item of items) {
      if (!item.item || !item.quantity || item.quantity <= 0) {
        res.status(400).json({ message: 'Mỗi item phải có item (MenuItem ID) và quantity lớn hơn 0' });
        return;
      }
      const menuItem = await MenuItem.findById(item.item);
      if (!menuItem) {
        res.status(404).json({ message: `MenuItem ${item.item} không tìm thấy` });
        return;
      }
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        tableNumber: tableNumber !== undefined ? tableNumber : null,
        customerName,
        items,
        totalAmount,
        voucherId: voucherId || null,
        paymentStatus: paymentStatus || 'pending',
      },
      { new: true, runValidators: true }
    ).select('-__v');
    if (!order) {
      res.status(404).json({ message: 'Đơn hàng không tồn tại' });
      return;
    }
    res.status(200).json({ order });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật đơn hàng', error: (error as Error).message });
  }
};

export const createOrder: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { customerName, items, totalAmount } = req.body;

    // Validate các trường bắt buộc
    if (!customerName || !items || !totalAmount) {
      res.status(400).json({ message: 'Thiếu các trường bắt buộc: customerName, items, totalAmount' });
      return;
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ message: 'Items phải là mảng không rỗng' });
      return;
    }

    for (const item of items) {
      if (!item.item || !item.quantity || item.quantity <= 0) {
        res.status(400).json({ message: 'Mỗi item phải có item (MenuItem ID) và quantity lớn hơn 0' });
        return;
      }
      const menuItem = await MenuItem.findById(item.item);
      if (!menuItem) {
        res.status(404).json({ message: `MenuItem ${item.item} không tìm thấy` });
        return;
      }
    }

    // Tạo đơn hàng mới
    const newOrder = new Order({
      customerName,
      tableNumber: null, // Không bắt buộc cho giao hàng
      items,
      totalAmount,
      orderTime: new Date(),
      status: 'pending',
      paymentStatus: 'pending',
    });

    const savedOrder = await newOrder.save();

    // Populate items.item để trả về thông tin món
    const populatedOrder = await Order.findById(savedOrder._id)
      .populate({
        path: 'items.item',
        model: 'MenuItem',
        select: 'name image description type price',
      })
      .lean();

    res.status(201).json({ message: 'Tạo đơn hàng thành công', order: populatedOrder });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi tạo đơn hàng', error: (error as Error).message });
  }
};