import React, { useEffect, useState } from 'react';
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

const OrderEditDrawer: React.FC<Props> = ({ order, menuItems, onClose, onSave }) => {
  const token = localStorage.getItem('token');
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order });
      setOrderItems([...order.items]);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  if (!editedOrder) return null;

  const updateOrderField = (field: keyof Order, value: any) =>
    setEditedOrder({ ...editedOrder, [field]: value });

  const updateItemField = (index: number, field: 'item' | 'quantity', value: any) => {
    const newItems = [...orderItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setOrderItems(newItems);
  };

  const handleSave = async () => {
    if (!editedOrder._id || !token) return toast.error('Thiếu thông tin đơn hàng');
    if (!editedOrder.customerName.trim() || !orderItems.length || orderItems.some(i => !i.item || i.quantity < 1) || editedOrder.totalAmount <= 0)
      return toast.error('Vui lòng điền đủ thông tin hợp lệ');

    setLoading(true);
    try {
      await axios.put(`/api/admin/order/orders/${editedOrder._id}`, {
        ...editedOrder,
        items: orderItems,
        tableNumber: orderType === 'delivery' ? null : editedOrder.tableNumber,
      }, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      toast.success('Cập nhật thành công');
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose}></div>

      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[500px] bg-white z-50 shadow-lg overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Chỉnh sửa đơn hàng</h2>
          <button
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-black"
            disabled={loading}
          >
            ×
          </button>
        </div>

        {/* Các nội dung như orderType, thông tin khách, món, tổng tiền, trạng thái */}
        {/* Bạn chèn phần form xử lý như cũ vào đây */}

        {/* Hành động */}
        <div className="flex justify-end gap-2 mt-6">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Hủy
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </div>
      </div>
    </>
  );
};

export default OrderEditDrawer;
