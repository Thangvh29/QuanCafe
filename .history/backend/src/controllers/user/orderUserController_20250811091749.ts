// controllers/userOrderController.ts
import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { validationResult } from 'express-validator';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Table from '../../models/Table';
import User from '../../models/User';

interface AuthRequest extends Request {
  user?: any;
  body: any;
}

/* ========== helpers ========== */
const validate = (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

const calculateTotalAmount = async (items: { item: string; quantity: number }[], voucherId?: string) => {
  if (!items || !items.length) return 0;
  const menuItems = await MenuItem.find({
    _id: { $in: items.map(i => i.item) }
  }).lean();

  if (menuItems.length !== items.length) {
    // nếu mismatch, tính với những món tồn tại, tránh crash
    // nhưng vẫn throw để frontend biết có vấn đề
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

/* ========== API handlers ========== */

/* GET MENU ITEMS */
export const getMenuItems: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find().select('name image description type price subtype');
  res.json({ success: true, menuItems });
});

/* GET CURRENT ORDER */
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order });
});

/* ADD ITEM TO ORDER (tự tạo order pending nếu chưa có) */
export const addItemToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });
  const { itemId, quantity } = req.body;
  if (!itemId || !quantity || quantity < 1) return res.status(400).json({ message: 'Dữ liệu thêm món không hợp lệ' });

  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) return res.status(404).json({ message: 'Món ăn không tồn tại' });

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending'
    });
  }

  const existing = order.items.find(i => i.item.toString() === itemId);
  if (existing) existing.quantity += Number(quantity);
  else order.items.push({ item: itemId, quantity: Number(quantity) });

  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populated = await Order.findById(order._id)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populated });
});

/* UPDATE ITEM QUANTITY */
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });
  const { itemId, quantity } = req.body;
  if (!itemId || !quantity || quantity < 1) return res.status(400).json({ message: 'Dữ liệu không hợp lệ' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const item = order.items.find(i => i.item.toString() === itemId);
  if (!item) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  item.quantity = Number(quantity);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populated = await Order.findById(order._id)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populated });
});

/* REMOVE ITEM FROM ORDER */
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });
  const { itemId } = req.params;
  if (!itemId) return res.status(400).json({ message: 'itemId không hợp lệ' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populated = await Order.findById(order._id)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populated });
});

/* GET AVAILABLE TABLES
   Giữ tên endpoint cũ (/api/user/booking/tables) -> backend trả cả bàn available
   và nếu user có pending order với bàn thì annotate isMyTable = true
*/
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user || req.user.role !== 'user') return res.status(403).json({ message: 'Chỉ user mới được truy cập' });

  const { numberOfPeople } = req.query;
  const now = new Date();

  let q: any = { status: 'available' };
  if (numberOfPeople) q.seatCount = { $gte: Number(numberOfPeople) };
  q.$or = [{ qrScanLockUntil: null }, { qrScanLockUntil: { $lte: now } }];

  const tables = (await Table.find(q).select('tableNumber seatCount position description image qrCode status qrScanLockUntil').lean()) || [];

  const myOrder = await Order.findOne({ customerName: req.user.name, status: 'pending' }).lean();
  if (myOrder && myOrder.tableNumber) {
    const myTableNumber = myOrder.tableNumber;
    const exists = tables.some((t: any) => t.tableNumber === myTableNumber);
    if (!exists) {
      const myTable = await Table.findOne({ tableNumber: myTableNumber }).select('tableNumber seatCount position description image qrCode status qrScanLockUntil').lean();
      if (myTable) {
        (myTable as any).isMyTable = true;
        tables.unshift(myTable);
      }
    } else {
      (tables as any[]).forEach(t => { if (t.tableNumber === myTableNumber) (t as any).isMyTable = true; });
    }
  }

  res.json({ tables });
});

/* CHOOSE TABLE FOR ORDER
   Nếu user chưa có order pending -> tự tạo
   Nếu bàn đang available -> lock và gắn vào order
   Nếu bàn đang occupied nhưng đã thuộc về order pending của user -> trả về order (idempotent)
*/
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user || req.user.role !== 'user') return res.status(403).json({ message: 'Chỉ user mới được truy cập' });

  const { tableNumber } = req.body;
  if (!tableNumber) return res.status(400).json({ message: 'Vui lòng truyền tableNumber' });

  const now = new Date();

  // ensure order pending exists
  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending'
    });
    await order.save();
  }

  // try lock table if available
  const table = await Table.findOneAndUpdate(
    {
      tableNumber,
      status: 'available',
      $or: [{ qrScanLockUntil: null }, { qrScanLockUntil: { $lt: now } }]
    },
    { status: 'occupied', qrScanLockUntil: new Date(now.getTime() + 2.5 * 60 * 60 * 1000) },
    { new: true }
  );

  if (table) {
    order.tableNumber = tableNumber;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('items.item', 'name price image')
      .populate('voucherId', 'code discountPercentage');

    return res.json({ success: true, order: populated, message: `Bàn ${tableNumber} đã được giữ` });
  }

  // if cannot lock, but order already had that table -> return idempotent success
  if (order.tableNumber === tableNumber) {
    const populated = await Order.findById(order._id)
      .populate('items.item', 'name price image')
      .populate('voucherId', 'code discountPercentage');
    return res.json({ success: true, order: populated, message: `Bạn đã giữ bàn ${tableNumber}` });
  }

  return res.status(400).json({ message: 'Bàn không khả dụng' });
});

/* APPLY VOUCHER */
export const applyVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });
  if (!validate(req, res)) return;

  const { voucherCode } = req.body;
  const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase(), isActive: true });
  if (!voucher || voucher.expiryDate < new Date()) return res.status(404).json({ message: 'Voucher không hợp lệ hoặc hết hạn' });

  const user = await User.findById(req.user._id);
  if (!user?.vouchers?.includes(voucher._id)) return res.status(400).json({ message: 'Bạn chưa lưu voucher này' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  const populated = await Order.findById(order._id)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populated });
});

/* CANCEL ORDER */
export const cancelOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  if (order.tableNumber) {
    await Table.findOneAndUpdate({ tableNumber: order.tableNumber }, { status: 'available', qrScanLockUntil: null });
  }

  order.status = 'cancelled';
  await order.save();
  res.json({ success: true, message: 'Đã hủy đơn hàng' });
});

/* CONFIRM ORDER */
export const confirmOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
  if (!order.items || !order.items.length) return res.status(400).json({ message: 'Đơn hàng trống' });

  if (order.voucherId) {
    const voucher = await Voucher.findById(order.voucherId);
    if (voucher) {
      voucher.usageCount += 1;
      if (voucher.usageLimit && voucher.usageCount >= voucher.usageLimit) voucher.isActive = false;
      await voucher.save();
    }
  }

  order.status = 'confirmed';
  await order.save();

  const populated = await Order.findById(order._id)
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populated });
});
