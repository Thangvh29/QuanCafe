import { RequestHandler } from 'express';
import asyncHandler from 'express-async-handler';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Ship, { ShipStatus } from '../../models/Ship';
import User from '../../models/User';
import mongoose from 'mongoose';

/**
 * Hàm tính tổng tiền đơn hàng
 */
async function calcTotalAmount(items: any[]) {
  const menuItems = await Promise.all(items.map(i => MenuItem.findById(i.item)));
  return items.reduce((total, i, idx) => {
    const menuItem = menuItems[idx];
    return menuItem ? total + menuItem.price * i.quantity : total;
  }, 0);
}

/**
 * 1. Tạo đơn ship
 */
export const createShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  if (!req.user) return res.status(401).json({ message: 'Vui lòng đăng nhập' });

  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

  const order = await Order.create({
    customerName: user.name,
    items: [],
    totalAmount: 0,
    status: 'pending',
    paymentStatus: 'pending'
  });

  const ship = await Ship.create({
    address: user.address || '',
    phoneNumber: user.phone || '',
    orderId: order._id,
    status: ShipStatus.ACCEPTED
  });

  res.status(201).json({ message: 'Tạo đơn ship thành công', order, ship });
});

/**
 * 2. Thêm món vào đơn
 */
export const addItemToShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  const { orderId, menuItemId, quantity } = req.body;

  const [order, menuItem] = await Promise.all([
    Order.findById(orderId),
    MenuItem.findById(menuItemId)
  ]);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
  if (!menuItem) return res.status(404).json({ message: 'Không tìm thấy món' });

  const existingItem = order.items.find(i => i.item.toString() === menuItemId);
  existingItem ? (existingItem.quantity += quantity) : order.items.push({ item: menuItem._id, quantity });

  order.totalAmount = await calcTotalAmount(order.items);
  await order.save();

  res.status(200).json({ message: 'Thêm món thành công', order });
});

/**
 * 3. Xóa món khỏi đơn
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
  if (note && ship.orderId) {
    (ship.orderId as any).note = note;
    await (ship.orderId as any).save();
  }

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
  order.totalAmount = total - (total * voucher.discount) / 100;
  await order.save();

  res.status(200).json({ message: 'Áp dụng voucher thành công', order });
});

/**
 * 6. Xem trạng thái đơn
 */
export const getShipStatus: RequestHandler = asyncHandler(async (req: any, res) => {
  const { shipId } = req.params;
  const ship = await Ship.findById(shipId).populate('orderId');
  if (!ship) return res.status(404).json({ message: 'Không tìm thấy đơn ship' });
  res.status(200).json({ ship });
});

/**
 * 7. Lịch sử đơn giao (theo user)
 */
export const getShipHistory: RequestHandler = asyncHandler(async (req: any, res) => {
  if (!req.user) return res.status(401).json({ message: 'Vui lòng đăng nhập' });

  const orders = await Ship.find()
    .populate({
      path: 'orderId',
      match: { customerName: req.user.name }
    })
    .sort({ createdAt: -1 });

  res.status(200).json({ orders: orders.filter(o => o.orderId) });
});

/**
 * 8. Hủy đơn trong 10 phút (pending/accepted)
 */
export const cancelShipOrder: RequestHandler = asyncHandler(async (req: any, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ message: 'Chỉ hủy được đơn ở trạng thái pending hoặc confirmed' });
  }

  const diffMinutes = (Date.now() - order.createdAt.getTime()) / 60000;
  if (diffMinutes > 10) {
    return res.status(400).json({ message: 'Đơn đã quá thời gian hủy' });
  }

  order.status = 'cancelled';
  await order.save();

  await Ship.findOneAndUpdate({ orderId }, { status: ShipStatus.FAILED });
  res.status(200).json({ message: 'Hủy đơn thành công' });
});
