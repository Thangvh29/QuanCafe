import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Table from '../../models/Table';
import User from '../../models/User';

// ====================
// INTERFACE
// ====================
interface AuthRequest extends Request {
  user?: any;
  body: any;
}

// ====================
// VALIDATION
// ====================
export const addItemValidation = [
  body('itemId').isMongoId().withMessage('ID món ăn không hợp lệ'),
  body('quantity').isInt({ min: 1 }).withMessage('Số lượng phải >= 1'),
];
export const updateItemQuantityValidation = addItemValidation;
export const removeItemValidation = [
  param('itemId').isMongoId().withMessage('ID món ăn không hợp lệ'),
];
export const chooseTableValidation = [
  body('tableNumber').isInt({ min: 1 }).withMessage('Số bàn không hợp lệ'),
];
export const applyVoucherValidation = [
  body('voucherCode').notEmpty().withMessage('Vui lòng nhập mã voucher'),
];
export const addNoteValidation = [
  body('note').isString().trim().withMessage('Ghi chú phải là chuỗi'),
];
export const changeOrderValidation = [
  body('items').isArray().withMessage('Danh sách món phải là mảng'),
  body('items.*.item').isMongoId().withMessage('ID món ăn không hợp lệ'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Số lượng phải >= 1'),
];

// ====================
// HELPER: Validate Request
// ====================
const validate = (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

// HELPER: Calculate Total Amount
const calculateTotalAmount = async (items: { item: string | mongoose.Types.ObjectId; quantity: number }[], voucherId?: string) => {
  if (!items.length) {
    console.warn('No items provided for total calculation');
    throw new Error('Danh sách món ăn rỗng');
  }

  const itemIds = items.map(i => i.item.toString()); // Chuyển đổi item thành chuỗi
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).select('price');
  console.log('Item IDs:', itemIds, 'Menu Items:', menuItems);

  if (!menuItems.length) {
    console.warn('No menu items found for the provided item IDs');
    throw new Error('Không tìm thấy món ăn nào trong danh sách');
  }

  let total = items.reduce((sum, i) => {
    const menuItem = menuItems.find(m => m._id.toString() === i.item.toString()); // So sánh chuỗi với chuỗi
    if (!menuItem) {
      console.warn(`Menu item not found for ID: ${i.item}`);
      throw new Error(`Món ăn với ID ${i.item} không tồn tại`);
    }
    if (!menuItem.price || menuItem.price <= 0) {
      console.warn(`Invalid price for menu item: ${i.item}`);
      throw new Error(`Giá của món ăn ${i.item} không hợp lệ`);
    }
    return sum + menuItem.price * i.quantity;
  }, 0);

  if (voucherId) {
    const voucher = await Voucher.findById(voucherId);
    console.log('Voucher:', voucher);
    if (voucher && voucher.isActive) {
      if (voucher.discountPercentage < 0 || voucher.discountPercentage > 100) {
        throw new Error('Phần trăm giảm giá không hợp lệ');
      }
      total *= (100 - voucher.discountPercentage) / 100;
    } else {
      console.warn(`Invalid or inactive voucher: ${voucherId}`);
      throw new Error(`Voucher không hợp lệ hoặc đã hết hạn: ${voucherId}`);
    }
  }

  return Math.round(total);
};
// ====================
// GET MENU ITEMS
// ====================
export const getMenuItems: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const menuItems = await MenuItem.find({}).select('name image description type price subtype');
  res.json({ menuItems });
});

// ====================
// GET CURRENT ORDER
// ====================
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.json({ order: null });

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// ADD ITEM TO ORDER
// ====================
export const addItemToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) return res.status(404).json({ message: 'Món ăn không tồn tại' });

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
    });
  }

  const itemIndex = order.items.findIndex(i => i.item.toString() === itemId);
  if (itemIndex === -1) {
    order.items.push({ item: itemId, quantity });
  } else {
    order.items[itemIndex].quantity += quantity;
  }

  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// UPDATE ITEM QUANTITY
// ====================
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const itemIndex = order.items.findIndex(i => i.item.toString() === itemId);
  if (itemIndex === -1) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  if (quantity <= 0) {
    order.items.splice(itemIndex, 1);
  } else {
    order.items[itemIndex].quantity = quantity;
  }

  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});


// REMOVE ITEM FROM ORDER
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const itemIndex = order.items.findIndex(i => i.item.toString() === itemId);
  if (itemIndex === -1) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  // Xóa item
  order.items.splice(itemIndex, 1);

  if (order.items.length === 0) {
    // Không còn món nào => set tổng = 0, bỏ voucher nếu muốn
    order.totalAmount = 0;
    order.voucherId = undefined;
    await order.save();

    return res.json({ 
      order: await Order.findById(order._id)
        .populate('items.item', 'name price image subtype')
        .populate('voucherId', 'code discountPercentage')
    });
  }

  // Còn món => tính lại tổng
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// CHOOSE TABLE FOR ORDER
// ====================
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { tableNumber } = req.body;

  const table = await Table.findOne({ tableNumber });
  if (!table) return res.status(404).json({ message: 'Bàn không tồn tại' });
  if (table.status !== 'available') return res.status(400).json({ message: 'Bàn đang bận' });

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
    });
  }

  order.tableNumber = tableNumber;
  await order.save();

  table.status = 'occupied';
  table.lockedBy = req.user._id;
  table.qrScanLockUntil = new Date(Date.now() + 2.5 * 60 * 60 * 1000);
  await table.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// APPLY VOUCHER
// ====================
export const applyVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { voucherCode } = req.body;

  const voucher = await Voucher.findOne({ code: voucherCode, isActive: true });
  if (!voucher) return res.status(404).json({ message: 'Voucher không hợp lệ hoặc đã hết hạn' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// ADD NOTE TO ORDER
// ====================
export const addNoteToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { note } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.note = note;
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// CANCEL ORDER
// ====================
export const cancelOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  if (order.tableNumber) {
    const table = await Table.findOne({ tableNumber: order.tableNumber });
    if (table) {
      table.status = 'available';
      table.qrScanLockUntil = null;
      table.lockedBy = null;
      await table.save();
    }
  }

  order.status = 'cancelled';
  await order.save();

  res.json({ success: true, message: 'Đơn hàng đã hủy' });
});

// ====================
// CONFIRM ORDER
// ====================
export const confirmOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  if (order.items.length === 0) return res.status(400).json({ message: 'Đơn hàng rỗng' });

  if (order.voucherId) {
    const voucher = await Voucher.findById(order.voucherId);
    if (voucher) {
      voucher.usageCount += 1;
      if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) {
        voucher.isActive = false;
      }
      await voucher.save();
    }
  }

  order.status = 'confirmed';
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// ORDER HISTORY
// ====================
export const orderHistory: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const orders = await Order.find({
    customerName: req.user.name,
    status: { $in: ['confirmed', 'completed', 'cancelled'] },
  })
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage')
    .sort({ orderTime: -1 });
  res.json({ success: true, orders });
});

// ====================
// CHANGE ORDER WITHIN 5 MINUTES
// ====================
export const changeOrderWithin5Minutes: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { items } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const diffMinutes = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);
  if (diffMinutes > 5) return res.status(400).json({ message: 'Quá 5 phút, không thể đổi món' });

  for (const item of items) {
    const menuItem = await MenuItem.findById(item.item);
    if (!menuItem) return res.status(404).json({ message: `Món ${item.item} không tồn tại` });
  }

  order.items = items;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});
// Lấy đơn hàng đang thực hiện trong vòng 5 phút
export const getActiveOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user._id;
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

  const orders = await Order.find({
    user: userId,
    status: 'pending',
    orderTime: { $gte: fiveMinutesAgo }
  }).populate('items.item');

  res.json({ orders });
});
// Lấy đơn hàng đang thực hiện trong vòng 5 phút
export const getActiveOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user._id;
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

  const orders = await Order.find({
    user: userId,
    status: 'pending',
    orderTime: { $gte: fiveMinutesAgo }
  }).populate('items.item');

  res.json({ orders });
});
