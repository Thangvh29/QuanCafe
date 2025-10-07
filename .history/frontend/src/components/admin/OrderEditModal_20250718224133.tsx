import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Select, Button } from '../CommonComponents';

interface OrderItem {
  item: string;
  quantity: number;
}

interface Order {
  _id?: string;
  tableNumber: number | null;
  customerName: string;
  orderTime: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  voucherId?: string | null;
}

interface MenuItem {
  _id?: string;
  name: string;
  type: 'beverage' | 'topping' | 'food';
  description: string;
  image: string;
  subtype: string;
}

interface Props {
  order: Order | null;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const OrderEditModal: React.FC<Props> = ({ order, menuItems, onClose, onSave }) => {
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  // Khởi tạo state
  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order, tableNumber: order.tableNumber ?? null });
      setOrderItems([...order.items]);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  const handleSave = async () => {
    if (!editedOrder?._id || !token) {
      toast.error('Thiếu thông tin đơn hàng');
      onClose();
      return;
    }
    if (
      !editedOrder.customerName.trim() ||
      !orderItems.length ||
      orderItems.some((i) => !i.item || i.quantity < 1) ||
      editedOrder.totalAmount <= 0
    ) {
      toast.error('Vui lòng điền đủ thông tin hợp lệ');
      return;
    }

    setLoading(true);
    try {
      await axios.put(
        `/api/admin/order/orders/${editedOrder._id}`,
        {
          ...editedOrder,
          items: orderItems,
          tableNumber: orderType === 'delivery' ? null : editedOrder.tableNumber,
        },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
      );
      toast.success('Đơn hàng đã được cập nhật');
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (orderItems.some((i) => !i.item)) {
      toast.error('Chọn món cho các mục hiện tại trước');
      return;
    }
    setOrderItems([...orderItems, { item: '', quantity: 1 }]);
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
      onClick={(e) => e.target === e.currentTarget && !loading && onClose()}
    >
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6">
        <button
          className="absolute top-2 right-3 text-gray-500 hover:text-black text-2xl"
          onClick={() => {
            console.log