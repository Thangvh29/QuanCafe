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
const calculateTotalAmount = async (items: { item: string; quantity: number }[], voucherId?: string) => {
  // Query tất cả items một lần để tối ưu
  const itemIds = items.map(i => i.item);
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).lean();

  // Check nếu thiếu items
  if (menuItems.length !== items.length) {
    const foundIds = menuItems.map(mi => mi._id.toString());
    const missingIds = itemIds.filter(id => !foundIds.includes(id));
    console.error('Missing MenuItems for IDs:', missingIds); // Debug log
    throw new Error(`Một số món ăn không tồn tại với IDs: ${missingIds.join(', ')}`);
  }

  let total = 0;
  for (const orderItem of items) {
    const menuItem = menuItems.find(mi => mi._id.toString() === orderItem.item);
    if (!menuItem) {
      // Redundant check nhưng an toàn
      throw new Error(`Món ăn không tồn tại cho item: ${orderItem.item}`);
    }
    total += menuItem.price * orderItem.quantity;
  }

  if (voucherId) {
    const voucher = await Voucher.findById(voucherId);
    if (voucher && voucher.isActive && voucher.expiryDate > new Date()) {
      if (voucher.minOrderAmount && total < voucher.minOrderAmount) {
        throw new Error('Chưa đạt giá trị tối thiểu để áp dụng voucher');
      }
      let discount = (total * voucher.discountPercentage) / 100;
      if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
        discount = voucher.maxDiscountAmount;
      }
      total -= discount;
    } else {
      throw new Error('Voucher không hợp lệ hoặc đã hết hạn');
    }
  }

  return total;
};

// GET MENU ITEMS
export const getMenuItems: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find().select('name image description type price subtype');
  res.json({ success: true, menuItems });
});

// ====================
// GET CURRENT ORDER
// ====================
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order });
});

// ADD ITEM TO ORDER
export const addItemToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;

  const { itemId, quantity } = req.body;

  // Check sớm item tồn tại để tránh xử lý thừa
  const menuItem = await MenuItem.findById(itemId).lean();
  if (!menuItem) {
    console.error('Item not found for ID:', itemId); // Debug log
    return res.status(404).json({ message: `Món ăn không tồn tại với ID: ${itemId}` });
  }

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });

  if (!order) {
    // Tạo order mới nếu chưa có
    order = new Order({
      customerName: req.user.name,
      orderTime: new Date(),
      items: [{ item: itemId, quantity }],
      totalAmount: menuItem.price * quantity, // Tính sơ bộ, sẽ recalculate nếu có voucher
      status: 'pending',
      paymentStatus: 'pending',
      note: '',
    });
  } else {
    // Cập nhật order hiện tại
    const existingItem = order.items.find(i => i.item.toString() === itemId);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      order.items.push({ item: itemId, quantity });
    }
    // Recalculate total (sử dụng helper)
    order.totalAmount = await calculateTotalAmount(order.items, order.voucherId?.toString());
  }

  await order.save();

  // Populate để return full info
  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populatedOrder });
});

// UPDATE ITEM QUANTITY
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const item = order.items.find(i => i.item.toString() === itemId);
  if (!item) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// REMOVE ITEM
// ====================
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// CHOOSE TABLE
// ====================
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { tableNumber } = req.body;

  const now = new Date();
  const table = await Table.findOneAndUpdate(
    {
      tableNumber,
      status: 'available',
      $or: [
        { qrScanLockUntil: null },
        { qrScanLockUntil: { $lt: now } }
      ]
    },
    { status: 'occupied', qrScanLockUntil: new Date(now.getTime() + 2.5 * 60 * 60 * 1000) },
    { new: true }
  );

  if (!table) return res.status(400).json({ message: 'Bàn không khả dụng' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.tableNumber = tableNumber;
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// APPLY VOUCHER
// ====================
export const applyVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { voucherCode } = req.body;

  const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase(), isActive: true });
  if (!voucher || voucher.expiryDate < new Date()) {
    return res.status(404).json({ message: 'Voucher không hợp lệ hoặc hết hạn' });
  }

  const user = await User.findById(req.user._id);
  if (!user?.vouchers?.includes(voucher._id)) {
    return res.status(400).json({ message: 'Bạn chưa lưu voucher này' });
  }

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// ADD NOTE
// ====================
export const addNoteToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { note } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.note = note;
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// CANCEL ORDER
// ====================
export const cancelOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  if (order.tableNumber) {
    await Table.findOneAndUpdate(
      { tableNumber: order.tableNumber },
      { status: 'available', qrScanLockUntil: null }
    );
  }

  order.status = 'cancelled';
  await order.save();
  res.json({ success: true, message: 'Đã hủy đơn hàng' });
});

// ====================
// CONFIRM ORDER
// ====================
export const confirmOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
  if (!order.items.length) return res.status(400).json({ message: 'Đơn hàng trống' });

  // Chỉ tăng usageCount khi xác nhận đơn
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
    .populate('items.item', 'name price')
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
    .populate('items.item', 'name price')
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
    .populate('items.item', 'name price')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});
