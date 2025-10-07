import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Ship, { ShipStatus } from '../../models/Ship';

// INTERFACE
interface GuestRequest extends Request {
  session: any;
  body: any;
}

// VALIDATION
export const createShipValidation = [
  body('address').notEmpty().withMessage('Địa chỉ không được để trống'),
  body('phoneNumber').matches(/^\+?([0-9]{10,12})$/).withMessage('Số điện thoại không hợp lệ'),
];
export const addItemValidation = [
  body('itemId').isMongoId().withMessage('ID món ăn không hợp lệ'),
  body('quantity').isInt({ min: 1 }).withMessage('Số lượng phải >= 1'),
];
export const updateItemQuantityValidation = addItemValidation;
export const removeItemValidation = [
  param('itemId').isMongoId().withMessage('ID món ăn không hợp lệ'),
];
export const updateShippingInfoValidation = createShipValidation;
export const confirmShipValidation = [
  body('customerName').notEmpty().withMessage('Vui lòng nhập tên khách hàng'),
  body('guestEmail').optional().isEmail().withMessage('Email không hợp lệ'),
  body('guestPhone').optional().isMobilePhone('any').withMessage('Số điện thoại không hợp lệ'),
];

// HELPER: validate request
const validate = (req: GuestRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

// HELPER: tính tổng tiền
const calculateTotalAmount = async (items: { item: string | mongoose.Types.ObjectId; quantity: number }[]) => {
  if (!items.length) return 0;

  const itemIds = items.map(i => new mongoose.Types.ObjectId(i.item.toString()));
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).select('price');

  const total = items.reduce((sum, i) => {
    const menuItem = menuItems.find(m => m._id.toString() === i.item.toString());
    return sum + (menuItem?.price || 0) * i.quantity;
  }, 0);

  return Math.round(total);
};

// HELPER: chỉ tạo Order (chưa tạo Ship)
const getOrCreatePendingOrder = async (req: GuestRequest) => {
  let orderId = req.session.shipOrderId;
  let order = orderId ? await Order.findById(orderId) : null;

  if (!order || order.status !== 'pending') {
    order = new Order({
      customerName: 'Guest',
      items: [],
      totalAmount: 0,
      status: 'pending',
      paymentStatus: 'pending',
    });
    await order.save();
    req.session.shipOrderId = order._id.toString();
  }
  return order;
};

// ---------------- CONTROLLERS ----------------

// Tạo Ship khi guest nhập địa chỉ
export const createShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { address, phoneNumber } = req.body;

  const order = await getOrCreatePendingOrder(req);

  let ship = await Ship.findOne({ orderId: order._id });
  if (!ship) {
    ship = new Ship({
      address,
      phoneNumber,
      orderId: order._id,
      status: ShipStatus.ACCEPTED,
    });
    await ship.save();
  } else {
    ship.address = address;
    ship.phoneNumber = phoneNumber;
    await ship.save();
  }

  res.status(201).json({ success: true, message: 'Tạo đơn ship thành công', order, ship });
});

// Menu
export const getMenuItemsForShip: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find({}).select('name image description type price subtype');
  res.status(200).json({ menuItems });
});

// Lấy đơn ship hiện tại
export const getCurrentShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  const order = await getOrCreatePendingOrder(req);
  const ship = await Ship.findOne({ orderId: order._id });

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});

// Thêm món
export const addItemToShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await getOrCreatePendingOrder(req);
  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) return res.status(404).json({ message: 'Món ăn không tồn tại' });

  const existingItem = order.items.find(i => i.item.toString() === itemId);
  if (existingItem) existingItem.quantity += quantity;
  else order.items.push({ item: itemId, quantity });

  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  const ship = await Ship.findOne({ orderId: order._id });
  res.json({ success: true, order: populatedOrder, ship });
});

// Cập nhật số lượng
export const updateItemQuantityInShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await getOrCreatePendingOrder(req);
  const item = order.items.find(i => i.item.toString() === itemId);
  if (!item) return res.status(404).json({ message: 'Món ăn không có trong đơn hàng' });

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  const ship = await Ship.findOne({ orderId: order._id });
  res.json({ success: true, order: populatedOrder, ship });
});

// Xóa món
export const removeItemFromShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const order = await getOrCreatePendingOrder(req);
  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  const ship = await Ship.findOne({ orderId: order._id });
  res.json({ success: true, order: populatedOrder, ship });
});

// Update shipping info
export const updateShippingInfo: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { address, phoneNumber } = req.body;

  const order = await getOrCreatePendingOrder(req);
  let ship = await Ship.findOne({ orderId: order._id });
  if (!ship) {
    ship = new Ship({ address, phoneNumber, orderId: order._id, status: ShipStatus.ACCEPTED });
  } else {
    ship.address = address;
    ship.phoneNumber = phoneNumber;
  }
  await ship.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});

// Confirm
export const confirmShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { customerName } = req.body;

  const order = await getOrCreatePendingOrder(req);
  const ship = await Ship.findOne({ orderId: order._id });
  if (!ship) return res.status(400).json({ message: 'Chưa nhập thông tin ship' });

  if (order.items.length === 0) return res.status(400).json({ message: 'Đơn hàng rỗng' });

  order.customerName = customerName;
  order.status = 'confirmed';
  await order.save();

  ship.status = ShipStatus.ASSIGNED;
  await ship.save();

  req.session.shipOrderId = null;

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship, message: 'Đơn ship đã xác nhận' });
});

// Cancel
export const cancelShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  const order = await getOrCreatePendingOrder(req);
  const ship = await Ship.findOne({ orderId: order._id });

  if (!ship) return res.status(400).json({ message: 'Không có đơn ship để hủy' });

  order.status = 'cancelled';
  await order.save();

  ship.status = ShipStatus.FAILED;
  await ship.save();

  req.session.shipOrderId = null;
  res.json({ success: true, message: 'Hủy đơn ship thành công' });
});
