import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult, query } from 'express-validator';

import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Table from '../../models/Table';
import User from '../../models/User';

// Interface request có user
interface AuthRequest extends Request {
  user?: any;
  body: any;
}

/* ========================= HELPERS ========================= */
const validate = (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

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

/* ========================= GET MENU ITEMS ========================= */
export const getMenuItems: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find().select('name image description type price subtype');
  res.json({ success: true, menuItems });
});

/* ========================= GET CURRENT ORDER ========================= */
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user) return res.status(401).json({ message: 'Không được phép truy cập' });
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order });
});

/* ========================= ADD ITEM TO ORDER (giữ nguyên) ========================= */
export const addItemToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  // validations omitted here; assume applied in route
  const { itemId, quantity } = req.body;
  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) return res.status(404).json({ message: 'Món ăn không tồn tại' });

  // tìm order pending, nếu không có -> TẠO order pending rỗng (fix case chọn món đầu tiên)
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
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populatedOrder });
});

/* ========================= GET AVAILABLE TABLES ========================= */
/*
  Sửa: nếu user có pending order với bàn cụ thể, trả về bàn đó (kèm isMyTable: true)
  để frontend không "mất" bàn đã chọn.
*/
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { numberOfPeople } = req.query;
  const now = new Date();

  // tìm các bàn sẵn sàng
  let q: any = { status: 'available' };
  if (numberOfPeople) {
    q.seatCount = { $gte: Number(numberOfPeople) };
  }
  q.$or = [
    { qrScanLockUntil: null },
    { qrScanLockUntil: { $lte: now } }
  ];

  const tables = await Table.find(q).select('tableNumber seatCount position description image qrCode status qrScanLockUntil').lean();

  // nếu user có pending order với tableNumber -> lấy và thêm vào danh sách nếu chưa tồn tại
  const myPendingOrder = await Order.findOne({ customerName: req.user.name, status: 'pending' }).lean();
  if (myPendingOrder && myPendingOrder.tableNumber) {
    const myTableNumber = myPendingOrder.tableNumber;
    const exists = tables.some(t => t.tableNumber === myTableNumber);
    if (!exists) {
      const myTable = await Table.findOne({ tableNumber: myTableNumber }).select('tableNumber seatCount position description image qrCode status qrScanLockUntil').lean();
      if (myTable) {
        // annotate để frontend phân biệt
        (myTable as any).isMyTable = true;
        tables.unshift(myTable); // đặt lên đầu để dễ thấy
      }
    } else {
      // nếu có trong danh sách thì annotate
      tables.forEach(t => {
        if (t.tableNumber === myTableNumber) (t as any).isMyTable = true;
      });
    }
  }

  res.json({ tables });
});

/* ========================= CHOOSE TABLE FOR ORDER ========================= */
/*
  Sửa: nếu không có order pending -> tự tạo order pending rỗng, sau đó gắn bàn.
  Nếu bàn đã bị locked/occupied nhưng là của chính pending order của user -> cho phép trả về.
*/
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(403).json({ message: 'Chỉ người dùng mới có quyền thực hiện' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { tableNumber } = req.body;
  if (!tableNumber) return res.status(400).json({ message: 'Vui lòng truyền tableNumber' });

  const now = new Date();

  // 1) Tìm hoặc tạo order pending cho user (upsert, nhưng trả về document mới)
  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending',
    });
    await order.save();
  }

  // 2) Cố gắng lock bàn nếu đang available
  const table = await Table.findOneAndUpdate(
    {
      tableNumber,
      status: 'available',
      $or: [
        { qrScanLockUntil: null },
        { qrScanLockUntil: { $lt: now } }
      ]
    },
    {
      status: 'occupied',
      qrScanLockUntil: new Date(now.getTime() + 2.5 * 60 * 60 * 1000)
    },
    { new: true }
  );

  if (table) {
    // thành công: gắn bàn vào order
    order.tableNumber = tableNumber;
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('items.item', 'name price image')
      .populate('voucherId', 'code discountPercentage');

    return res.json({ success: true, order: populatedOrder, message: `Bàn ${tableNumber} đã được giữ cho bạn` });
  }

  // Nếu không lock được bàn (bàn bị occupied/locked), nhưng kiểm tra xem bàn đó có thuộc về chính order pending của user không
  if (order.tableNumber === tableNumber) {
    // bàn đã được gán trước đó cho chính user -> trả về order (idempotent)
    const populatedOrder = await Order.findById(order._id)
      .populate('items.item', 'name price image')
      .populate('voucherId', 'code discountPercentage');

    return res.json({ success: true, order: populatedOrder, message: `Bạn đã giữ bàn ${tableNumber}` });
  }

  // Nếu không lock được và không phải của user -> trả lỗi
  return res.status(400).json({ message: 'Bàn không khả dụng' });
});

/* ========================= APPLY VOUCHER (giữ nguyên) ========================= */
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
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populatedOrder });
});

/* ========================= CANCEL ORDER (giữ nguyên nhưng an toàn) ========================= */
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

/* ========================= CONFIRM ORDER (giữ nguyên) ========================= */
export const confirmOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
  if (!order.items.length) return res.status(400).json({ message: 'Đơn hàng trống' });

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
    .populate('items.item', 'name price image')
    .populate('voucherId', 'code discountPercentage');

  res.json({ success: true, order: populatedOrder });
});
