import asyncHandler from 'express-async-handler';
import Order from '../../models/Order';
import MenuItem from '../../models/MenuItem';
import Voucher from '../../models/Voucher';
import Table from '../../models/Table';
import User from '../../models/User';
import mongoose from 'mongoose';

// ====== HÀM NỘI BỘ: TÍNH TỔNG TIỀN ======
const calculateTotalAmount = async (items, voucherId = null) => {
  let total = 0;

  for (const orderItem of items) {
    const menuItem = await MenuItem.findById(orderItem.item);
    if (!menuItem) throw new Error('Món ăn không tồn tại');
    total += menuItem.price * orderItem.quantity;
  }

  // Nếu có voucher
  if (voucherId) {
    const voucher = await Voucher.findById(voucherId);
    if (voucher && voucher.isActive && voucher.expiryDate > new Date()) {
      if (voucher.minOrderAmount && total < voucher.minOrderAmount) {
        throw new Error('Đơn hàng chưa đạt giá trị tối thiểu để áp dụng voucher');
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

// ====== LẤY DANH SÁCH MENU ======
export const getMenuItems = asyncHandler(async (req, res) => {
  const menuItems = await MenuItem.find();
  res.json({ success: true, menuItems });
});

// ====== XEM ĐƠN HÀNG HIỆN TẠI ======
export const getCurrentOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' })
    .populate('items.item')
    .populate('voucherId');
  res.json({ success: true, order });
});

// ====== THÊM MÓN ======
export const addItemToOrder = asyncHandler(async (req, res) => {
  const { itemId, quantity } = req.body;

  const menuItem = await MenuItem.findById(itemId);
  if (!menuItem) throw new Error('Món ăn không tồn tại');

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });

  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
      status: 'pending'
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

  res.json({ success: true, order });
});

// ====== CẬP NHẬT SỐ LƯỢNG MÓN ======
export const updateItemQuantity = asyncHandler(async (req, res) => {
  const { itemId, quantity } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  const item = order.items.find(i => i.item.toString() === itemId);
  if (!item) throw new Error('Món không tồn tại trong đơn');

  item.quantity = quantity;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  res.json({ success: true, order });
});

// ====== XÓA MÓN ======
export const removeItemFromOrder = asyncHandler(async (req, res) => {
  const { itemId } = req.params;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  order.items = order.items.filter(i => i.item.toString() !== itemId);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  res.json({ success: true, order });
});

// ====== CHỌN BÀN CHO ĐƠN ======
export const chooseTableForOrder = asyncHandler(async (req, res) => {
  const { tableNumber } = req.body;
  const table = await Table.findOne({ tableNumber });

  if (!table) throw new Error('Bàn không tồn tại');
  if (table.status !== 'available') throw new Error('Bàn hiện không trống');

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  order.tableNumber = tableNumber;
  await order.save();

  res.json({ success: true, order });
});

// ====== ÁP DỤNG VOUCHER ======
export const applyVoucher = asyncHandler(async (req, res) => {
  const { voucherCode } = req.body;

  const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase(), isActive: true });
  if (!voucher) throw new Error('Voucher không hợp lệ hoặc đã hết hạn');

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  res.json({ success: true, order });
});

// ====== THÊM GHI CHÚ ======
export const addNoteToOrder = asyncHandler(async (req, res) => {
  const { note } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  order.note = note;
  await order.save();

  res.json({ success: true, order });
});

// ====== HỦY ĐƠN HÀNG ======
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  order.status = 'cancelled';
  await order.save();

  res.json({ success: true, message: 'Đơn hàng đã được hủy' });
});

// ====== XÁC NHẬN ĐƠN ======
export const confirmOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  order.status = 'confirmed';
  await order.save();

  res.json({ success: true, order });
});

// ====== LỊCH SỬ GỌI ĐỒ ======
export const orderHistory = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customerName: req.user.name, status: { $ne: 'pending' } })
    .populate('items.item')
    .populate('voucherId');
  res.json({ success: true, orders });
});

// ====== ĐỔI MÓN TRONG 5 PHÚT ======
export const changeOrderWithin5Minutes = asyncHandler(async (req, res) => {
  const { items } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) throw new Error('Không tìm thấy đơn hàng');

  const diffMinutes = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);
  if (diffMinutes > 5) throw new Error('Đã quá 5 phút, không thể đổi món');

  order.items = items;
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  res.json({ success: true, order });
});
