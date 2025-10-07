// guestOrderController.ts
import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Table from '../../models/Table';

// INTERFACE
interface GuestRequest extends Request {
  session: any; // Để lưu orderId tạm
  body: any;
}

// VALIDATION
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
export const addNoteValidation = [
  body('note').isString().trim().withMessage('Ghi chú phải là chuỗi'),
];
export const confirmOrderValidation = [
  body('customerName').notEmpty().withMessage('Vui lòng nhập tên khách hàng'),
  body('guestEmail').optional().isEmail().withMessage('Email không hợp lệ'),
  body('guestPhone').optional().isMobilePhone().withMessage('Số điện thoại không hợp lệ'),
];

// HELPER: Validate Request
const validate = (req: GuestRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

// HELPER: Calculate Total Amount (Không dùng voucher)
const calculateTotalAmount = async (items: { item: string | mongoose.Types.ObjectId; quantity: number }[]) => {
  if (!items.length) {
    throw new Error('Danh sách món ăn rỗng');
  }

  const itemIds = items.map(i => new mongoose.Types.ObjectId(i.item.toString()));
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).select('price');

  if (menuItems.length !== items.length) {
    throw new Error('Không tìm thấy một số món ăn trong danh sách');
  }

  const total = items.reduce((sum, i) => {
    const menuItem = menuItems.find(m => m._id.toString() === i.item.toString());
    return sum + (menuItem?.price || 0) * i.quantity;
  }, 0);

  return Math.round(total);
};

// HELPER: Get or create pending order from session
const getOrCreatePendingOrder = async (req: GuestRequest) => {
  let orderId = req.session.orderId;
  let order = orderId ? await Order.findById(orderId) : null;

  if (!order || order.status !== 'pending') {
    order = new Order({
      customerName: 'Guest', // Default tạm
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending',
    });
    await order.save();
    req.session.orderId = order._id.toString();
  }
  return order;
};

// GET MENU ITEMS (public)
export const getMenuItems: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find().sort({ type: 1, subtype: 1 });
  res.json({ success: true, menuItems });
});

// GET CURRENT ORDER
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  const order = await getOrCreatePendingOrder(req);
  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder });
});

// ADD ITEM TO ORDER
export const addItemToOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) {
    return res.status(404).json({ message: 'Món ăn không tồn tại' });
  }

  const order = await getOrCreatePendingOrder(req);
  const existingItem = order.items.find(i => i.item.toString() === itemId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    order.items.push({ item: itemId, quantity });
  }

  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder });
});

// UPDATE ITEM QUANTITY
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await getOrCreatePendingOrder(req);
  const item = order.items.find(i => i.item.toString() === itemId);

  if (!item) {
    return res.status(404).json({ message: 'Món ăn không có trong đơn hàng' });
  }

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder });
});

// REMOVE ITEM FROM ORDER
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const order = await getOrCreatePendingOrder(req);
  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder });
});

// CHOOSE TABLE FOR ORDER
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { tableNumber } = req.body;

  const table = await Table.findOne({ tableNumber });
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }
  if (table.status !== 'available') {
    return res.status(400).json({ message: 'Bàn đang bận' });
  }

  const order = await getOrCreatePendingOrder(req);
  if (order.tableNumber && order.tableNumber !== tableNumber) {
    const oldTable = await Table.findOne({ tableNumber: order.tableNumber });
    if (oldTable) {
      oldTable.status = 'available';
      await oldTable.save();
    }
  }

  order.tableNumber = tableNumber;
  table.status = 'occupied'; // Không lock như user, chỉ set occupied tạm
  await table.save();
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder });
});

// ADD NOTE TO ORDER
export const addNoteToOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { note } = req.body;

  const order = await getOrCreatePendingOrder(req);
  order.note = note;
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder });
});

// CONFIRM ORDER
export const confirmOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { customerName, guestEmail, guestPhone } = req.body;

  const order = await getOrCreatePendingOrder(req);
  if (order.items.length === 0) {
    return res.status(400).json({ message: 'Đơn hàng rỗng' });
  }

  order.customerName = customerName;
  // Nếu model Order chưa có guestEmail/guestPhone, cần thêm vào schema
  // Ví dụ: order.guestEmail = guestEmail; order.guestPhone = guestPhone;

  order.status = 'confirmed';
  await order.save();

  // Xóa session sau confirm
  req.session.orderId = null;

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, message: 'Đơn hàng đã xác nhận. Chúng tôi sẽ liên hệ nếu cần.' });
});

// CANCEL ORDER
export const cancelOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  const order = await getOrCreatePendingOrder(req);

  if (order.tableNumber) {
    const table = await Table.findOne({ tableNumber: order.tableNumber });
    if (table) {
      table.status = 'available';
      await table.save();
    }
  }

  order.status = 'cancelled';
  await order.save();
  req.session.orderId = null;
  res.json({ success: true, message: 'Đơn hàng đã hủy' });
});