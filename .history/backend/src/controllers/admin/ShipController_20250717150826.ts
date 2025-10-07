import { RequestHandler } from "express";
import { schedule } from 'node-cron';
import { Request, Response } from 'express';
import Ship, { ShipStatus } from '../../models/Ship';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';

// Tạo đơn giao hàng mới
export const createShipping: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, address, phoneNumber } = req.body;

    console.log('createShipping called with body:', req.body);

    // Validate các trường bắt buộc
    if (!orderId || !address || !phoneNumber) {
      res.status(400).json({ message: 'Tất cả các trường là bắt buộc' });
      return;
    }

    // Kiểm tra định dạng số điện thoại
    if (!/^\+?([0-9]{10,12})$/.test(phoneNumber)) {
      res.status(400).json({ message: 'Số điện thoại không hợp lệ' });
      return;
    }

    // Kiểm tra orderId tồn tại
    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404).json({ message: 'Đơn hàng không tìm thấy' });
      return;
    }

    // Tạo đơn giao hàng mới
    const newShipping = new Ship({
      orderId,
      address,
      phoneNumber,
      status: ShipStatus.ACCEPTED,
      shippingTime: new Date(),
    });

    const savedShipping = await newShipping.save();
    const populatedShipping = await Ship.findById(savedShipping._id).populate({
      path: 'orderId',
      select: 'customerName tableNumber items',
      populate: {
        path: 'items.item',
        model: 'MenuItem',
        select: 'name image description type',
      },
    });

    res.status(201).json({ message: 'Thêm đơn giao hàng thành công', shipping: populatedShipping });
  } catch (error) {
    console.error('Error in createShipping:', error);
    res.status(500).json({ message: 'Lỗi khi thêm đơn giao hàng', error: (error as Error).message });
  }
};

// Lấy danh sách tất cả đơn giao hàng hoặc đơn hôm nay
export const getShippings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const isToday = req.path.includes('/today');
    const query = isToday
      ? {
          shippingTime: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            $lt: new Date(new Date().setHours(24, 0, 0, 0)),
          },
        }
      : {};
    console.log(`Fetching shippings with query: ${JSON.stringify(query)}`);
    const shippings = await Ship.find(query)
      .populate({
        path: 'orderId',
        select: 'customerName tableNumber items',
        populate: {
          path: 'items.item',
          model: 'MenuItem',
          select: 'name image description type',
        },
      })
      .sort({ shippingTime: -1 })
      .lean();
    console.log(`Found ${shippings.length} shippings`);
    res.status(200).json({ shippings });
  } catch (error) {
    console.error('Error in getShippings:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách đơn giao hàng', error: (error as Error).message });
  }
};

// Lấy lịch sử đơn giao hàng (7 ngày trước)
export const getHistoryShippings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    console.log(`Fetching history shippings before: ${sevenDaysAgo}`);
    const shippings = await Ship.find({ shippingTime: { $lte: sevenDaysAgo } })
      .populate({
        path: 'orderId',
        select: 'customerName tableNumber items',
        populate: {
          path: 'items.item',
          model: 'MenuItem',
          select: 'name image description type',
        },
      })
      .sort({ shippingTime: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    const total = await Ship.countDocuments({ shippingTime: { $lte: sevenDaysAgo } });
    console.log(`Found ${shippings.length} history shippings`);
    res.status(200).json({ shippings, total, page, limit });
  } catch (error) {
    console.error('Error in getHistoryShippings:', error);
    res.status(500).json({ message: 'Lỗi khi lấy lịch sử đơn giao hàng', error: (error as Error).message });
  }
};

// Duyệt đơn giao hàng (gán nhân viên giao hàng và chuyển trạng thái sang assigned)
export const assignShipping: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { deliveryPerson } = req.body;
    console.log(`Assigning shipping ${id} with deliveryPerson: ${deliveryPerson}`);
    const updateData: { status: ShipStatus; deliveryPerson?: string } = { status: ShipStatus.ASSIGNED };
    if (deliveryPerson) {
      updateData.deliveryPerson = deliveryPerson;
    }
    const shipping = await Ship.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate({
      path: 'orderId',
      select: 'customerName tableNumber items',
      populate: {
        path: 'items.item',
        model: 'MenuItem',
        select: 'name image description type',
      },
    });
    if (!shipping) {
      res.status(404).json({ message: 'Đơn giao hàng không tìm thấy' });
      return;
    }
    res.status(200).json({ message: 'Đã duyệt đơn giao hàng', shipping });
  } catch (error) {
    console.error('Error in assignShipping:', error);
    res.status(500).json({ message: 'Lỗi khi duyệt đơn giao hàng', error: (error as Error).message });
  }
};

// Hủy đơn giao hàng (chuyển trạng thái sang failed)
export const cancelShipping: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    console.log(`Cancelling shipping ${id}`);
    const shipping = await Ship.findByIdAndUpdate(
      id,
      { status: ShipStatus.FAILED },
      { new: true, runValidators: true }
    ).populate({
      path: 'orderId',
      select: 'customerName tableNumber items',
      populate: {
        path: 'items.item',
        model: 'MenuItem',
        select: 'name image description type',
      },
    });
    if (!shipping) {
      res.status(404).json({ message: 'Đơn giao hàng không tìm thấy' });
      return;
    }
    res.status(200).json({ message: 'Đã hủy đơn giao hàng', shipping });
  } catch (error) {
    console.error('Error in cancelShipping:', error);
    res.status(500).json({ message: 'Lỗi khi hủy đơn giao hàng', error: (error as Error).message });
  }
};

// Cập nhật trạng thái đơn giao hàng (in_progress, delivering, success)
export const updateShippingStatus: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    console.log(`Updating shipping ${id} to status: ${status}`);
    if (!Object.values(ShipStatus).includes(status)) {
      res.status(400).json({ message: 'Trạng thái không hợp lệ' });
      return;
    }
    const updateData: { status: ShipStatus; estimatedDeliveryTime?: Date } = { status };
    if (status === ShipStatus.SUCCESS) {
      updateData.estimatedDeliveryTime = new Date();
    }
    const shipping = await Ship.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate({
      path: 'orderId',
      select: 'customerName tableNumber items',
      populate: {
        path: 'items.item',
        model: 'MenuItem',
        select: 'name image description type',
      },
    });
    if (!shipping) {
      res.status(404).json({ message: 'Đơn giao hàng không tìm thấy' });
      return;
    }
    res.status(200).json({ message: 'Cập nhật trạng thái đơn giao hàng thành công', shipping });
  } catch (error) {
    console.error('Error in updateShippingStatus:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật trạng thái đơn giao hàng', error: (error as Error).message });
  }
};

// Tự động xóa các đơn giao hàng sau 7 ngày
const autoDeleteOldShippings = async () => {
  try {
    console.log(`Starting autoDeleteOldShippings at ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    console.log(`Querying shippings before: ${sevenDaysAgo}`);
    const shippingsToDelete = await Ship.find({
      shippingTime: { $lt: sevenDaysAgo },
      status: { $in: [ShipStatus.SUCCESS, ShipStatus.FAILED] },
    }).lean();
    console.log(`Found ${shippingsToDelete.length} shippings to delete`);
    const result = await Ship.deleteMany({
      shippingTime: { $lt: sevenDaysAgo },
      status: { $in: [ShipStatus.SUCCESS, ShipStatus.FAILED] },
    });
    console.log(`Deleted ${result.deletedCount} shippings at ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`);
  } catch (error) {
    console.error('Error in autoDeleteOldShippings:', error);
  }
};

schedule('0 0 * * *', autoDeleteOldShippings, {
  timezone: 'Asia/Ho_Chi_Minh'
});

// Tạo đơn ship mới
export const createOrderShip: RequestHandler = async (req: Request, res: Response) => {
  try {
    console.log('createOrderShip called with body:', req.body);
    const { customerName, items, totalAmount, address, phoneNumber, shippingTime } = req.body;

    if (!customerName || !items || !Array.isArray(items) || items.length === 0 || !address || !phoneNumber || !shippingTime) {
      return res.status(400).json({ message: 'Vui lòng nhập đủ thông tin: tên, địa chỉ, sđt, thời gian, món' });
    }

    // Validate phone
    if (!/^\+?([0-9]{10,12})$/.test(phoneNumber)) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ (10-12 số)' });
    }

    // Kiểm tra món có tồn tại không
    for (const item of items) {
      if (!item.item || item.quantity <= 0) {
        return res.status(400).json({ message: 'Dữ liệu món ăn không hợp lệ' });
      }
      const found = await MenuItem.findById(item.item);
      if (!found) {
        return res.status(404).json({ message: `Không tìm thấy món với ID: ${item.item}` });
      }
    }

    // Tạo Order trước
    const newOrder = new Order({
      tableNumber: null,
      customerName,
      items,
      totalAmount,
      orderTime: new Date(),
      status: 'pending',
      paymentStatus: 'pending',
    });

    const savedOrder = await newOrder.save();

    // Tạo Ship liên kết
    const newShip = new Ship({
      orderId: savedOrder._id,
      address,
      phoneNumber,
      shippingTime: new Date(shippingTime),
      status: ShipStatus.ACCEPTED,
    });

    const savedShip = await newShip.save();

    const populatedShip = await Ship.findById(savedShip._id).populate({
      path: 'orderId',
      select: 'customerName tableNumber items',
      populate: {
        path: 'items.item',
        model: 'MenuItem',
        select: 'name image description type',
      },
    });

    return res.status(201).json({
      message: 'Tạo đơn order + ship thành công',
      order: savedOrder,
      ship: populatedShip,
    });
  } catch (error) {
    console.error('Error in createOrderShip:', error);
    res.status(500).json({ message: 'Lỗi server khi tạo đơn ship', error: (error as Error).message });
  }
};