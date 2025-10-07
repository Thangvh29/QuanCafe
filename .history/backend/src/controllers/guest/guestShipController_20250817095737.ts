// guestShipController.ts
import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Ship, { ShipStatus } from '../../models/Ship';

// INTERFACE
interface GuestRequest extends Request {
  session: any; // Để lưu orderId tạm (liên kết với Ship)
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
export const updateShippingInfoValidation = [
  body('address').notEmpty().withMessage('Địa chỉ không được để trống'),
  body('phoneNumber').matches(/^\+?([0-9]{10,12})$/).withMessage('Số điện thoại không hợp lệ'),
];
export const confirmShipValidation = [
  body('customerName').notEmpty().withMessage('Vui lòng nhập tên khách hàng'),
  body('guestEmail').optional().isEmail().withMessage('Email không hợp lệ'),
  body('guestPhone').optional().isMobilePhone().withMessage('Số điện thoại không hợp lệ'), // Additional phone if needed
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

// HELPER: Calculate Total Amount (No voucher for guest)
const calculateTotalAmount = async (items: { item: string | mongoose.Types.ObjectId; quantity: number }[]) => {
  if (!items.length) return 0;  // <-- sửa chỗ này

  const itemIds = items.map(i => new mongoose.Types.ObjectId(i.item.toString()));
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).select('price');

  const total = items.reduce((sum, i) => {
    const menuItem = menuItems.find(m => m._id.toString() === i.item.toString());
    return sum + (menuItem?.price || 0) * i.quantity;
  }, 0);

  return Math.round(total);
};


// HELPER: Get or create pending order and ship from session
const getOrCreatePendingShip = async (req: GuestRequest, address?: string, phoneNumber?: string) => {
  let orderId = req.session.shipOrderId;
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
    req.session.shipOrderId = order._id.toString();

    // Tạo Ship nếu chưa có
    let ship = await Ship.findOne({ orderId: order._id });
    if (!ship) {
      ship = new Ship({
        address: address || '',
        phoneNumber: phoneNumber || '',
        orderId: order._id,
        status: ShipStatus.ACCEPTED,
      });
      await ship.save();
    }
  }

  // Đảm bảo Ship tồn tại
  let ship = await Ship.findOne({ orderId: order._id });
  if (!ship) {
    ship = new Ship({
      address: address || '',
      phoneNumber: phoneNumber || '',
      orderId: order._id,
      status: ShipStatus.ACCEPTED,
    });
    await ship.save();
  }

  return { order, ship };
};
// HELPER: Get or create pending order (chỉ order, không ship)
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

// CREATE SHIP ORDER
export const createShipOrder: RequestHandler = asyncHandler(async (req, res) => {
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
  }

  res.status(201).json({ message: 'Tạo đơn ship thành công', order, ship });
});

// GET MENU ITEMS FOR SHIP (public)
export const getMenuItemsForShip: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find({}).select('name image description type price subtype');
  res.status(200).json({ menuItems });
});

// GET CURRENT SHIP ORDER
export const getCurrentShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!req.session) {
    return res.status(500).json({ message: "Session chưa được khởi tạo" });
  }

  const { order, ship } = await getOrCreatePendingShip(req);

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});


// ADD ITEM TO SHIP ORDER
export const addItemToShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) {
    return res.status(404).json({ message: 'Món ăn không tồn tại' });
  }

  const { order, ship } = await getOrCreatePendingShip(req);
  const existingItem = order.items.find(i => i.item.toString() === itemId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    order.items.push({ item: itemId, quantity });
  }

  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});

// UPDATE ITEM QUANTITY IN SHIP ORDER
export const updateItemQuantityInShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const { order, ship } = await getOrCreatePendingShip(req);
  const item = order.items.find(i => i.item.toString() === itemId);

  if (!item) {
    return res.status(404).json({ message: 'Món ăn không có trong đơn hàng' });
  }

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});

// REMOVE ITEM FROM SHIP ORDER
export const removeItemFromShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const { order, ship } = await getOrCreatePendingShip(req);
  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items);
  await order.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});

// UPDATE SHIPPING INFO
export const updateShippingInfo: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { address, phoneNumber } = req.body;

  const { order, ship } = await getOrCreatePendingShip(req);

  ship.address = address;
  ship.phoneNumber = phoneNumber;
  await ship.save();

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship });
});

// CONFIRM SHIP ORDER
export const confirmShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  if (!validate(req, res)) return;
  const { customerName, guestEmail, guestPhone } = req.body;

  const { order, ship } = await getOrCreatePendingShip(req);

  if (order.items.length === 0) {
    return res.status(400).json({ message: 'Đơn hàng rỗng' });
  }

  order.customerName = customerName;
  // Nếu model Order chưa có guestEmail/guestPhone, cần thêm vào schema
  // Ví dụ: order.guestEmail = guestEmail; order.guestPhone = guestPhone;

  order.status = 'confirmed';
  await order.save();

  ship.status = ShipStatus.ASSIGNED; // Chuyển trạng thái ship
  await ship.save();

  // Xóa session sau confirm
  req.session.shipOrderId = null;

  const populatedOrder = await Order.findById(order._id).populate('items.item', 'name price image subtype');
  res.json({ success: true, order: populatedOrder, ship, message: 'Đơn hàng ship đã xác nhận. Chúng tôi sẽ liên hệ nếu cần.' });
});

// CANCEL SHIP ORDER
export const cancelShipOrder: RequestHandler = asyncHandler(async (req: GuestRequest, res) => {
  const { order, ship } = await getOrCreatePendingShip(req);

  const now = new Date();
  const diffMinutes = (now.getTime() - order.createdAt.getTime()) / 60000;
  if (diffMinutes > 10) {
    return res.status(400).json({ message: 'Đơn đã quá thời gian hủy' });
  }

  order.status = 'cancelled';
  await order.save();

  ship.status = ShipStatus.FAILED;
  await ship.save();

  req.session.shipOrderId = null;
  res.json({ success: true, message: 'Hủy đơn ship thành công' });
});