import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import type { MenuItem, Order } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const OrderMenu: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);

  const fetchCurrentOrder = async () => {
    try {
      const response = await axios.get('/api/user/order/current', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(response.data.order);
    } catch (err) {
      console.error('Error fetching current order:', err);
    }
  };

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/user/order/menu', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMenuItems(response.data.menuItems || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải menu.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchMenu();
      fetchCurrentOrder();
    }
  }, [token]);

  const handleAddItem = async (itemId: string) => {
    try {
      const response = await axios.post(
        '/api/user/order/add-item',
        { itemId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(response.data.order);
      await fetchCurrentOrder(); // Ensure sync
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể thêm món.');
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      if (quantity <= 0) {
        await handleRemoveItem(itemId);
        return;
      }
      const response = await axios.put(
        '/api/user/order/update-quantity',
        { itemId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(response.data.order);
      await fetchCurrentOrder(); // Ensure sync
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể cập nhật số lượng.');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const response = await axios.delete(
        `/api/user/order/remove-item/${itemId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(response.data.order);
      await fetchCurrentOrder(); // Ensure sync
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xóa món.');
    }
  };

  const handleApplyVoucher = () => {
    navigate('/user/voucher');
  };

  const handleConfirm = async () => {
    try {
      const response = await axios.put(
        '/api/user/order/confirm',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(response.data.order);
      setShowCart(false);
      await fetchCurrentOrder(); // Optional
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xác nhận đơn.');
    }
  };

  // Gom nhóm theo type và subtype
  const groupedItems = menuItems.reduce(
    (acc: { [key: string]: { [key: string]: MenuItem[] } }, item) => {
      if (!acc[item.type]) acc[item.type] = {};
      if (!acc[item.type][item.subtype]) acc[item.type][item.subtype] = [];
      acc[item.type][item.subtype].push(item);
      return acc;
    },
    {}
  );

  const getOrderItem = (itemId: string) => currentOrder?.items.find((i: any) => i.item?._id === itemId || i.item === itemId);

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn món</h2>

      {/* Render menu grouped */}
      {Object.keys(groupedItems).map((type) => (
        <div key={type} className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-700">{type}</h3>
          {Object.keys(groupedItems[type]).map((subtype) => (
            <div key={subtype} className="space-y-2">
              <h4 className="text-lg font-medium text-gray-600">{subtype}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupedItems[type][subtype].map((item) => {
                  const orderItem = getOrderItem(item._id);
                  return (
                    <div
                      key={item._id}
                      className="bg-white p-4 rounded-lg shadow space-y-2"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-32 object-cover rounded"
                        />
                      )}
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        {item.price.toLocaleString('vi-VN')} VND
                      </p>
                      <div className="flex justify-end">
                        {orderItem ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleUpdateQuantity(item._id, orderItem.quantity - 1)}
                              className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="font-medium">{orderItem.quantity}</span>
                            <button
                              onClick={() => handleUpdateQuantity(item._id, orderItem.quantity + 1)}
                              className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                            >
                              <Plus size={16} />
                            </button>
                            <button
                              onClick={() => handleRemoveItem(item._id)}
                              className="p-1 bg-red-200 rounded hover:bg-red-300"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddItem(item._id)}
                            className="bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700"
                          >
                            Thêm
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Nút giỏ hàng */}
      <button
        onClick={() => setShowCart(true)}
        className="fixed bottom-4 right-4 bg-amber-600 text-white p-4 rounded-full shadow-lg hover:bg-amber-700"
      >
        <ShoppingCart size={24} />
        {currentOrder?.items.length ? ` (${currentOrder.items.reduce((sum, i) => sum + i.quantity, 0)})` : ''}
      </button>

      {/* Modal giỏ hàng */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg Không cần, fix là thêm vào populate.

Bây giờ, output code.

Vì là fix từng, đầu tiên fix OrderMenu, nhưng để fix đầy đủ, cần backend.

Người dùng cung cấp document orderUserController.ts, vậy fix nó.

Output artifact cho orderUserController.ts với populate đầy đủ.

Và OrderMenu.tsx với fix handleUpdateQuantity để remove khi quantity <=0, và thêm fetch sau action.

Yes.<xaiArtifact artifact_id="4a1a3726-312a-4527-bc7f-f513c4b68eba" artifact_version_id="0975e034-918c-4698-81ee-cda5406124fd" title="orderUserController.ts" contentType="text/typescript">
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

// HELPER: Calculate Total Amount
const calculateTotalAmount = async (items: { item: string; quantity: number }[], voucherId?: string) => {
  // Query tất cả items một lần để tối ưu
  const itemIds = items.map(i => i.item);
  const menuItems = await MenuItem.find({ _id: { $in: itemIds } }).select('price');
  let total = items.reduce((acc, curr) => {
    const menuItem = menuItems.find(mi => mi._id.toString() === curr.item);
    return acc + (menuItem ? menuItem.price * curr.quantity : 0);
  }, 0);

  if (voucherId) {
    const voucher = await Voucher.findById(voucherId);
    if (voucher && voucher.isActive) {
      total -= total * (voucher.discountPercentage / 100);
    }
  }
  return total;
};

// ====================
// GET MENU ITEMS
// ====================
export const getMenuItems: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const menuItems = await MenuItem.find({}).select('name image description type price subtype');
  res.json({ menuItems });
});

// ====================
// GET CURRENT ORDER
// ====================
export const getCurrentOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.json({ order: null });

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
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
    });
  }

  const itemIndex = order.items.findIndex(i => i.item.toString() === itemId);
  if (itemIndex === -1) {
    order.items.push({ item: itemId, quantity });
  } else {
    order.items[itemIndex].quantity += quantity;
  }

  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// UPDATE ITEM QUANTITY
// ====================
export const updateItemQuantity: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId, quantity } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const itemIndex = order.items.findIndex(i => i.item.toString() === itemId);
  if (itemIndex === -1) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  if (quantity <= 0) {
    order.items.splice(itemIndex, 1);
  } else {
    order.items[itemIndex].quantity = quantity;
  }

  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// REMOVE ITEM FROM ORDER
// ====================
export const removeItemFromOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { itemId } = req.params;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  const itemIndex = order.items.findIndex(i => i.item.toString() === itemId);
  if (itemIndex === -1) return res.status(404).json({ message: 'Món không tồn tại trong đơn' });

  order.items.splice(itemIndex, 1);
  order.totalAmount = await calculateTotalAmount(order.items, order.voucherId);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ order: populatedOrder });
});

// ====================
// CHOOSE TABLE FOR ORDER
// ====================
export const chooseTableForOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { tableNumber } = req.body;

  const table = await Table.findOne({ tableNumber });
  if (!table) return res.status(404).json({ message: 'Bàn không tồn tại' });
  if (table.status !== 'available') return res.status(400).json({ message: 'Bàn đang bận' });

  let order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) {
    order = new Order({
      customerName: req.user.name,
      items: [],
      totalAmount: 0,
    });
  }

  order.tableNumber = tableNumber;
  await order.save();

  table.status = 'occupied';
  table.lockedBy = req.user._id;
  table.qrScanLockUntil = new Date(Date.now() + 2.5 * 60 * 60 * 1000);
  await table.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// APPLY VOUCHER
// ====================
export const applyVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { voucherCode } = req.body;

  const voucher = await Voucher.findOne({ code: voucherCode, isActive: true });
  if (!voucher) return res.status(404).json({ message: 'Voucher không hợp lệ' });

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.voucherId = voucher._id;
  order.totalAmount = await calculateTotalAmount(order.items, voucher._id);
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});

// ====================
// ADD NOTE TO ORDER
// ====================
export const addNoteToOrder: RequestHandler = asyncHandler(async (req: AuthRequest, res) => {
  if (!validate(req, res)) return;
  const { note } = req.body;

  const order = await Order.findOne({ customerName: req.user.name, status: 'pending' });
  if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });

  order.note = note;
  await order.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('items.item', 'name price image subtype')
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
    const table = await Table.findOne({ tableNumber: order.tableNumber });
    if (table) {
      table.status = 'available';
      table.qrScanLockUntil = null;
      table.lockedBy = null;
      await table.save();
    }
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
    .populate('items.item', 'name price image subtype')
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
    .populate('items.item', 'name price image subtype')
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
    .populate('items.item', 'name price image subtype')
    .populate('voucherId', 'code discountPercentage');
  res.json({ success: true, order: populatedOrder });
});