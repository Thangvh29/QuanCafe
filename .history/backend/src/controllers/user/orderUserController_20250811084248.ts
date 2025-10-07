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

// ====================
// HELPER: Calculate Total Amount
// ====================
const calculateTotalAmount = async (items: { item: string; quantity: number }[], voucherId?: string) => {
  const menuItems = await MenuItem.find({
    _id: { $in: items.map(i => i.item) }
  }).lean();

  if (menuItems.length !== items.length) {
    throw new Error('Một số món ăn không tồn tại');
  }

  let total = 0;
  for (const orderItem of items) {
    const menuItem = menuItems.find(mi => mi._id.toString() === orderItem.item);
    if (!menuItem) throw new Error('Món ăn không tồn tại');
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
    }
  }

  return Math.max(total, 0);
};


// GET MENU ITEMS
// ====================
export const getMenuItems: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find().select('name image description type price subtype');
  res.json({ success: true, menuItems });
});

\export const getAvailableTables = asyncHandler(async (req: any, res) => {
  if (!req.user || req.user.role !== 'user') return res.status(403).json({ message: 'Chỉ người dùng' });
  const { numberOfPeople } = req.query;
  const now = new Date();

  // Bàn khả dụng nếu:
  // - status available và not locked, OR
  // - đang bị lock nhưng lockedBy = current user (để user vẫn thấy bàn mình đã chọn)
  const baseFilter: any = {
    $or: [
      {
        status: 'available',
        $or: [
          { qrScanLockUntil: null },
          { qrScanLockUntil: { $lte: now } }
        ]
      },
      {
        status: 'occupied',
        lockedBy: req.user._id // user đang giữ
      }
    ]
  };

  if (numberOfPeople) baseFilter.seatCount = { $gte: Number(numberOfPeople) };

  const tables = await Table.find(baseFilter).select('tableNumber seatCount position description image qrCode status qrScanLockUntil lockedBy');

  res.json({ tables });
});

export const chooseTableForOrder = asyncHandler(async (req: any, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });
  if (!validate(req, res)) return;

  const { tableNumber } = req.body;
  const now = new Date();

  // Tìm và lock bàn (chỉ lock nếu available OR expired lock)
  const table = await Table.findOneAndUpdate(
    {
      tableNumber,
      $or: [
        { status: 'available', $or: [{ qrScanLockUntil: null }, { qrScanLockUntil: { $lte: now } }] },
        // allow if already locked by this user
        { lockedBy: req.user._id }
      ]
    },
    {
      status: 'occupied',
      qrScanLockUntil: new Date(now.getTime() + 2.5 * 60 * 60 * 1000),
      lockedBy: req.user._id
    },
    { new: true }
  );

  if (!table) return res.status(400).json({ message: 'Bàn không khả dụng' });

  // Lấy hoặc tạo order pending
  const order = await getOrCreatePendingOrder(req.user.name);

  order.tableNumber = tableNumber;
  await order.save();

  const populated = await Order.findById(order._id)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populated, table });
});

// GET CURRENT ORDER
// ====================
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  // trả về order (có thể null)
  return res.json({ success: true, order: order || null });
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
      status: 'pending',
      paymentStatus: 'pending',
    });
  }

  const existingItem = order.items.find(i => i.item.toString() === itemId);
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
  res.json({ success: true, order: populatedOrder });
});

// ====================
// UPDATE ITEM QUANTITY
// ====================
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

const getOrCreatePendingOrder = async (username: string) => {
  let order = await Order.findOne({ customerName: username, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: username,
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending'
    });
    await order.save();
  }
  return order; 
};
export const cancelOrder = asyncHandler(async (req: any, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  if (order.tableNumber) {
    await Table.findOneAndUpdate(
      { tableNumber: order.tableNumber, lockedBy: req.user._id },
      { status: 'available', qrScanLockUntil: null, lockedBy: null }
    );
  }

  order.status = 'cancelled';
  await order.save();

  res.json({ success: true, message: 'Đã hủy đơn hàng' });
});