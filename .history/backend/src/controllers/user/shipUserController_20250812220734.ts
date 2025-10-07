import { RequestHandler } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, validationResult } from 'express-validator';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Ship, { ShipStatus } from '../../models/Ship';
import User from '../../models/User';
import mongoose from 'mongoose';

/**
 * 1. Tạo đơn ship
 */
export const createShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  if (!req.user) return res.status(401).json({ message: 'Vui lòng đăng nhập' });

  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

  // Tạo Order rỗng
  const order = new Order({
    userId: req.user._id,
    customerName: user.name,
    items: [],
    totalAmount: 0,
    status: 'pending',
    paymentStatus: 'pending'
  });
  await order.save();

  // Tạo Ship record
  const ship = new Ship({
    address: user.address || '',
    phoneNumber: user.phone || '',
    orderId: order._id,
    status: ShipStatus.ACCEPTED
  });
  await ship.save();

  res.status(201).json({ message: 'Tạo đơn ship thành công', order, ship });
});

/**
 * 2. Thêm món vào đơn
 */
export const addItemToShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  const { orderId, menuItemId, quantity } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const menuItem = await MenuItem.findById(menuItemId);
  if (!menuItem) return res.status(404).json({ message: 'Không tìm thấy món' });

  const existingItem = order.items.find(i => i.item.toString() === menuItemId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    order.items.push({ item: menuItem._id, quantity });
  }

  // Cập nhật tổng tiền
  order.totalAmount = await calcTotalAmount(order.items);
  await order.save();

  res.status(200).json({ message: 'Thêm món thành công', order });
});

/**
 * 3. Xóa món
 */
export const removeItemFromShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  const { orderId, menuItemId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.items = order.items.filter(i => i.item.toString() !== menuItemId);
  order.totalAmount = await calcTotalAmount(order.items);
  await order.save();

  res.status(200).json({ message: 'Xóa món thành công', order });
});

/**
 * 4. Cập nhật thông tin ship
 */
export const updateShipInfo: RequestHandler = asyncHandler(async (req: any, res) => {
  const { shipId, address, phoneNumber, note } = req.body;
  const ship = await Ship.findById(shipId).populate('orderId');
  if (!ship) return res.status(404).json({ message: 'Không tìm thấy đơn ship' });

  if (address) ship.address = address;
  if (phoneNumber) ship.phoneNumber = phoneNumber;
  if (note) (ship.orderId as any).note = note;

  await (ship.orderId as any).save();
  await ship.save();

  res.status(200).json({ message: 'Cập nhật thông tin thành công', ship });
});

/**
 * 5. Áp dụng voucher
 */
export const applyVoucherToShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  const { orderId, voucherCode } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const voucher = await Voucher.findOne({ code: voucherCode, isActive: true });
  if (!voucher) return res.status(404).json({ message: 'Voucher không hợp lệ' });

  order.voucherId = voucher._id;
  const total = await calcTotalAmount(order.items);
  order.totalAmount = Math.max(0, total - (total * voucher.discount) / 100);
  await order.save();

  res.status(200).json({ message: 'Áp dụng voucher thành công', order });
});
/**
 * 6. Xem trạng thái đơn - Đơn đang xử lý
 */
export const getShipStatus: RequestHandler = asyncHandler(async (req: any, res) => {
  const { shipId } = req.params;
  const userId = req.user._id;

  console.log('getShipStatus - shipId:', shipId, 'userId:', userId); // Debug

  const ship = await Ship.findById(shipId)
    .populate({
      path: 'orderId',
      match: { userId: new mongoose.Types.ObjectId(userId) },
      populate: {
        path: 'items.item',
        select: 'name image price'
      }
    });

  if (!ship) {
    console.log('getShipStatus - Ship not found for ID:', shipId);
    return res.status(404).json({ message: 'Không tìm thấy đơn giao hàng' });
  }

  if (!ship.orderId) {
    console.log('getShipStatus - Order not matched for userId:', userId);
    return res.status(403).json({ message: 'Đơn giao hàng không thuộc về bạn' });
  }

  console.log('getShipStatus - Found ship status:', ship.status); // Debug

  res.status(200).json({ status: ship.status });
});
/**
 * 7. Lịch sử đơn giao - Thành công & Thất bại
 */
export const getShipHistory: RequestHandler = asyncHandler(async (req: any, res) => {
  const userId = req.user._id;

  console.log('getShipHistory - userId:', userId); // Debug

  const historyStatuses = [ShipStatus.SUCCESS, ShipStatus.FAILED];

  const ships = await Ship.find({ status: { $in: historyStatuses } })
    .populate({
      path: 'orderId',
      match: { userId: new mongoose.Types.ObjectId(userId) },
      populate: {
        path: 'items.item',
        select: 'name image price'
      }
    })
    .sort({ createdAt: -1 });

  console.log('getShipHistory - Ships found:', ships.length); // Debug
  console.log('getShipHistory - Filtered orders:', ships.filter(ship => ship.orderId).length); // Debug

  const validOrders = ships.filter(ship => ship.orderId);
  if (validOrders.length === 0) {
    console.log('getShipHistory - No valid orders found for user');
    return res.status(200).json({ orders: [], message: 'Không có đơn hàng nào trong lịch sử' });
  }

  res.status(200).json({ orders: validOrders });
});
/**
 * 8. Hủy đơn trong 10 phút
 */
export const cancelShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const now = new Date();
  const diffMinutes = (now.getTime() - order.createdAt.getTime()) / 60000;
  if (diffMinutes > 10) {
    return res.status(400).json({ message: 'Đơn đã quá thời gian hủy' });
  }

  order.status = 'cancelled';
  await order.save();

  await Ship.findOneAndUpdate({ orderId }, { status: ShipStatus.FAILED });

  res.status(200).json({ message: 'Hủy đơn thành công' });
});
/**
 * 9. Lấy các đơn hàng hiện tại
 */
export const getCurrentShipOrders: RequestHandler = asyncHandler(async (req: any, res) => {
  const userId = req.user._id;
  const orders = await Ship.find({
    status: { $in: [ShipStatus.ACCEPTED, ShipStatus.ASSIGNED, 'processing', 'shipped'] }, // Thêm trạng thái khác nếu cần
  })
    .populate({
      path: 'orderId',
      match: {
        totalAmount: { $exists: true },
        userId: new mongoose.Types.ObjectId(userId),
      },
    })
    .sort({ createdAt: -1 });
  const validOrders = orders.filter(ship => ship.orderId);
  res.status(200).json({ orders: validOrders });
});
/**
 * Hàm tính tổng tiền
 */
async function calcTotalAmount(items: any[]) {
  let total = 0;
  for (const i of items) {
    const menuItem = await MenuItem.findById(i.item);
    if (menuItem) {
      total += menuItem.price * i.quantity;
    }
  }
  return total;
}

/**
 * Lấy danh sách menu cho Ship
 */
export const getMenuItemsForShip: RequestHandler = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find({})
    .select('name image description type price subtype');

  res.status(200).json({ menuItems });
});