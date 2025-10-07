import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Table from '../../models/Table';
import User from '../../models/User';

/**
 * orderUserController.ts
 * - Full controller for user order flows (menu, current order, add/update/remove items,
 *   choose table, apply voucher, add note, cancel, confirm, history, change within 5 minutes)
 *
 * Assumptions:
 * - Table model has optional field `lockedBy: ObjectId | null`
 * - Order model contains fields: customerName, items [{ item, quantity }], totalAmount, status, paymentStatus, tableNumber, voucherId, note, createdAt, ...
 */

// ====================
// INTERFACE
// ====================
interface AuthRequest extends Request {
  user?: any;
  body: any;
}

// ====================
// VALIDATION (exports used by routes)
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
// HELPERS
// ====================
const validate = (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

const calculateTotalAmount = async (items: { item: string; quantity: number }[], voucherId?: string | null) => {
  if (!items || items.length === 0) return 0;

  const itemIds = items.map(i => i.item);
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).lean();

  if (menuItems.length !== itemIds.length) {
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
      let discount = (total * (voucher.discountPercentage || 0)) / 100;
      if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
        discount = voucher.maxDiscountAmount;
      }
      total -= discount;
    }
  }

  return Math.max(total, 0);
};

const getOrCreatePendingOrder = async (username: string) => {
  let order = await Order.findOne({ customerName: username, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: username,
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending',
    });
    await order.save();
  }
  return order;
};

const populateOrderById = async (orderId: any) => {
  return await Order.findById(orderId)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');
};

// ====================
// CONTROLLERS / HANDLERS
// ====================

// GET MENU ITEMS
export const getMenuItems: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const menuItems = await MenuItem.find().select('name image description type price subtype');
  res.json({ success: true, menuItems });
});

// GET AVAILABLE TABLES (user) - show tables available OR tables locked by current user
export const getAvailableTables = asyncHandler(async (req: any, res: Response) => {
  if (!req.user || req.user.role !== 'user') return res.status(403).json({ message: 'Chỉ người dùng' });

  const { numberOfPeople } = req.query;
  const now = new Date();

  // show:
  // - tables that are available and not locked (or lock expired)
  // - tables that are occupied but lockedBy current user (so user still sees their own selection)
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
        lockedBy: req.user._id
      }
    ]
  };

  if (numberOfPeople) {
    baseFilter.seatCount = { $gte: Number(numberOfPeople) };
  }

  const tables = await Table.find(baseFilter).select('tableNumber seatCount position description image qrCode status qrScanLockUntil lockedBy');
  res.json({ success: true, tables });
});

// GET CURRENT PENDING ORDER (return null if none)
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: any, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: order || null });
});

// ADD ITEM TO ORDER
export const addItemToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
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

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});

// UPDATE ITEM QUANTITY
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const item = order.items.find(i => i.item.toString() === itemId);
  if (!item) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});

// REMOVE ITEM
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});

// CHOOSE TABLE FOR ORDER (create pending order if none, lock table with lockedBy)
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!validate(req, res)) return;
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const { tableNumber } = req.body;
  const now = new Date();

  // Try to find & lock table for this user.
  // Allow if:
  // - table is available and not locked (or lock expired), OR
  // - table already locked by this same user (so they can re-select)
  const table = await Table.findOneAndUpdate(
    {
      tableNumber,
      $or: [
        {
          status: 'available',
          $or: [
            { qrScanLockUntil: null },
            { qrScanLockUntil: { $lte: now } }
          ]
        },
        { lockedBy: req.user._id } // allow reclaiming same locked table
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

  // get or create pending order
  const order = await getOrCreatePendingOrder(req.user.name);

  order.tableNumber = tableNumber;
  await order.save();

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder, table });
});

// APPLY VOUCHER
export const applyVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!validate(req, res)) return;
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const { voucherCode } = req.body;
  const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase(), isActive: true });
  if (!voucher || voucher.expiryDate < new Date()) {
    return res.status(404).json({ message: 'Voucher không hợp lệ hoặc hết hạn' });
  }

  const user = await User.findById(req.user._id);
  if (!user?.vouchers?.includes(voucher._id)) {
    return res.status(400).json({ message: 'Bạn chưa lưu voucher này' });
  }

  const order = await getOrCreatePendingOrder(req.user.name);
  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});

// ADD NOTE
export const addNoteToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!validate(req, res)) return;
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const { note } = req.body;
  const order = await getOrCreatePendingOrder(req.user.name);
  order.note = note;
  await order.save();

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});

// CANCEL ORDER (free table if locked by this user)
export const cancelOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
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

// CONFIRM ORDER
export const confirmOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
  if (!order.items || order.items.length === 0) return res.status(400).json({ message: 'Đơn hàng trống' });

  // Voucher usage increment logic
  if (order.voucherId) {
    const voucher = await Voucher.findById(order.voucherId);
    if (voucher) {
      voucher.usageCount = (voucher.usageCount || 0) + 1;
      if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) {
        voucher.isActive = false;
      }
      await voucher.save();
    }
  }

  // finalize order
  order.status = 'confirmed';
  await order.save();

  // optionally mark table as booked/occupied and clear lockedBy? business rule:
  // here we'll keep status occupied but clear lockedBy (since order confirmed it's being used)
  if (order.tableNumber) {
    await Table.findOneAndUpdate(
      { tableNumber: order.tableNumber },
      { status: 'occupied', lockedBy: null }
    );
  }

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});

// ORDER HISTORY
export const orderHistory: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const orders = await Order.find({
    customerName: req.user.name,
    status: { $in: ['confirmed', 'completed', 'cancelled'] },
  })
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage')
    .sort({ createdAt: -1 });

  res.json({ success: true, orders });
});

// CHANGE ORDER WITHIN 5 MINUTES
export const changeOrderWithin5Minutes: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!validate(req, res)) return;
  if (!req.user) return res.status(401).json({ message: 'Không được phép' });

  const { items } = req.body;
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const diffMinutes = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);
  if (diffMinutes > 5) return res.status(400).json({ message: 'Quá 5 phút, không thể đổi món' });

  // validate all items exist
  for (const item of items) {
    const menuItem = await MenuItem.findById(item.item);
    if (!menuItem) return res.status(404).json({ message: `Món ${item.item} không tồn tại` });
  }

  order.items = items;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await populateOrderById(order._id);
  res.json({ success: true, order: populatedOrder });
});
