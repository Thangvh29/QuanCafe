import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Table from '../../models/Table';
import User from '../../models/User';
import { body, param, validationResult } from 'express-validator';

interface AuthRequest extends Request {
  user?: any;
  body: {
    itemId?: string;
    quantity?: number;
    tableNumber?: number;
    voucherCode?: string;
    note?: string;
    items?: { item: string; quantity: number }[];
  };
}

// ====================
// VALIDATIONS
// ====================
export const addItemValidation = [
  body('itemId').isMongoId().withMessage('ID món ăn phải là ObjectId hợp lệ'),
  body('quantity').isInt({ min: 1 }).withMessage('Số lượng phải là số nguyên dương'),
];

export const updateItemQuantityValidation = [
  body('itemId').isMongoId().withMessage('ID món ăn phải là ObjectId hợp lệ'),
  body('quantity').isInt({ min: 1 }).withMessage('Số lượng phải là số nguyên dương'),
];

export const removeItemValidation = [
  param('itemId').isMongoId().withMessage('ID món ăn phải là ObjectId hợp lệ'),
];

export const chooseTableValidation = [
  body('tableNumber').isInt({ min: 1 }).withMessage('Số bàn phải là số nguyên dương'),
];

export const applyVoucherValidation = [
  body('voucherCode').notEmpty().withMessage('Mã voucher không được để trống'),
];

export const addNoteValidation = [
  body('note').isString().withMessage('Ghi chú phải là chuỗi').trim(),
];

export const changeOrderValidation = [
  body('items').isArray().withMessage('Danh sách món phải là mảng'),
  body('items.*.item').isMongoId().withMessage('ID món ăn phải là ObjectId hợp lệ'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Số lượng phải là số nguyên dương'),
];

// ====================
// INTERNAL FUNCTION: CALCULATE TOTAL AMOUNT
// ====================
const calculateTotalAmount = async (items: { item: string; quantity: number }[], voucherId?: string) => {
  let total = 0;

  for (const orderItem of items) {
    const menuItem = await MenuItem.findById(orderItem.item);
    if (!menuItem) throw new Error('Món ăn không tồn tại');
    total += menuItem.price * orderItem.quantity;
  }

  if (voucherId) {
    const voucher = await Voucher.findById(voucherId);
    if (voucher && voucher.isActive && voucher.expiryDate > new Date()) {
      if (voucher.minOrderAmount && total < voucher.minOrderAmount) {
        throw new Error('Đơn hàng chưa đạt giá trị tối thiểu để áp dụng voucher');
      }
      if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) {
        throw new Error('Voucher đã hết lượt sử dụng');
      }
      let discount = (total * voucher.discountPercentage) / 100;
      if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
        discount = voucher.maxDiscountAmount;
      }
      total -= discount;
      voucher.usageCount += 1;
      if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) {
        voucher.isActive = false;
      }
      await voucher.save();
    }
  }

  return Math.max(total, 0);
};

// ====================
// GET ALL MENU ITEMS
// ====================
export const getMenuItems: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const menuItems = await MenuItem.find().select('name image description type price subtype');
  res.status(200).json({ success: true, menuItems });
});

// ====================
// GET CURRENT ORDER
// ====================
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.status(200).json({ success: true, order });
});

// ====================
// ADD ITEM TO ORDER
// ====================
export const addItemToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { itemId, quantity } = req.body;

  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) {
    res.status(404).json({ message: 'Món ăn không tồn tại' });
    return;
  }

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });

  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending',
    });
  }

  const existingItem = order.items.find((i) => i.item.toString() === itemId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    order.items.push({ item: itemId, quantity });
  }

  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// UPDATE ITEM QUANTITY
// ====================
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { itemId, quantity } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  const item = order.items.find((i) => i.item.toString() === itemId);
  if (!item) {
    res.status(404).json({ message: 'Món không tồn tại trong đơn' });
    return;
  }

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// REMOVE ITEM FROM ORDER
// ====================
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { itemId } = req.params;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  order.items = order.items.filter((i) => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// CHOOSE TABLE FOR ORDER
// ====================
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { tableNumber } = req.body;

  const table = await Table.findOne({ tableNumber });
  if (!table) {
    res.status(404).json({ message: 'Bàn không tồn tại' });
    return;
  }

  const now = new Date();
  if (table.status !== 'available' || (table.qrScanLockUntil && table.qrScanLockUntil > now)) {
    res.status(400).json({ message: 'Bàn hiện không trống' });
    return;
  }

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  order.tableNumber = tableNumber;
  table.status = 'occupied';
  table.qrScanLockUntil = new Date(now.getTime() + 2.5 * 60 * 60 * 1000);
  await table.save();
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// APPLY VOUCHER
// ====================
export const applyVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { voucherCode } = req.body;

  const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase(), isActive: true });
  if (!voucher || voucher.expiryDate < new Date()) {
    res.status(404).json({ message: 'Voucher không hợp lệ hoặc đã hết hạn' });
    return;
  }

  const user = await User.findById(req.user._id);
  if (!user || !user.vouchers?.includes(voucher._id)) {
    res.status(400).json({ message: 'Bạn chưa lưu voucher này' });
    return;
  }

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// ADD NOTE TO ORDER
// ====================
export const addNoteToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { note } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  order.note = note;
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// CANCEL ORDER
// ====================
export const cancelOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  if (order.tableNumber) {
    const table = await Table.findOne({ tableNumber: order.tableNumber });
    if (table) {
      table.status = 'available';
      table.qrScanLockUntil = null;
      await table.save();
    }
  }

  order.status = 'cancelled';
  await order.save();

  res.status(200).json({ success: true, message: 'Đơn hàng đã được hủy' });
});

// ====================
// CONFIRM ORDER
// ====================
export const confirmOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  if (!order.items.length) {
    res.status(400).json({ message: 'Đơn hàng phải có ít nhất một món' });
    return;
  }

  order.status = 'confirmed';
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});

// ====================
// ORDER HISTORY
// ====================
export const orderHistory: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const orders = await Order.find({
    customerName: req.user.name,
    status: { $in: ['confirmed', 'completed', 'cancelled'] },
  })
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage')
    .sort({ orderTime: -1 });

  res.status(200).json({ success: true, orders });
});

// ====================
// CHANGE ORDER WITHIN 5 MINUTES
// ====================
export const changeOrderWithin5Minutes: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { items } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    return;
  }

  const diffMinutes = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);
  if (diffMinutes > 5) {
    res.status(400).json({ message: 'Đã quá 5 phút, không thể đổi món' });
    return;
  }

  for (const item of items) {
    const menuItem = await MenuItem.findById(item.item);
    if (!menuItem) {
      res.status(404).json({ message: `Món ăn với ID ${item.item} không tồn tại` });
      return;
    }
  }

  order.items = items;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.status(200).json({ success: true, order: populatedOrder });
});