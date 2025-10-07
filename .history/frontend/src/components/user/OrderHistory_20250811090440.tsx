import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Edit, Minus, Plus } from 'lucide-react';
import type { Order } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const OrderHistory: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editItems, setEditItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/user/order/history', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(response.data.orders || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải lịch sử.');
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchOrders();
  }, [token]);

  const handleCancel = async (orderId: string) => {
    if (!window.confirm('Xác nhận hủy?')) return;
    try {
      await axios.put('/api/user/order/cancel', { orderId }, { headers: { Authorization: `Bearer ${token}` } });
      setOrders(orders.map(o => o._id === orderId ? { ...o, status: 'cancelled' } : o));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể hủy.');
    }
  };

  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    setEditItems(order.items.map(i => ({ ...i })));
  };

  const updateQuantity = (itemId: string, qty: number) => {
    setEditItems(editItems.map(i => i.item._id === itemId ? { ...i, quantity: Math.max(1, qty) } : i));
  };

  const removeItem = (itemId: string) => {
    setEditItems(editItems.filter(i => i.item._id !== itemId));
  };

  const handleSaveEdit = async () => {
    try {
      const response = await axios.put('/api/user/order/change', { items: editItems }, { headers: { Authorization: `Bearer ${token}` } });
      setOrders(orders.map(o => o._id === editingOrder?._id ? response.data.order : o));
      setEditingOrder(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể lưu thay đổi.');
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="p-4">
      {orders.map((order) => (
        <div key={order._id} className="bg-white shadow p-4 rounded mb-4">
          <p>Đơn {order._id} - Status: {order.status}</p>
          <p>Tổng: {order.totalAmount.toLocaleString('vi-VN')} VND</p>
          <button onClick={() => handleCancel(order._id)} className="bg-red-600 text-white px-2 py-1 rounded mr-2"><Trash2 size={18} /></button>
          <button onClick={() => handleEdit(order)} className="bg-blue-600 text-white px-2 py-1 rounded"><Edit size={18} /></button>

          {editingOrder?._id === order._id && (
            <div className="mt-4">
              {editItems.map((i) => (
                <div key={i.item._id} className="flex justify-between mb-2">
                  <p>{i.item.name} x {i.quantity}</p>
                  <div>
                    <button onClick={() => updateQuantity(i.item._id, i.quantity - 1)}><Minus size={14} /></button>
                    <button onClick={() => updateQuantity(i.item._id, i.quantity + 1)}><Plus size={14} /></button>
                    <button onClick={() => removeItem(i.item._id)}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
              <button onClick={handleSaveEdit} className="bg-green-600 text-white px-4 py-2 rounded w-full">
                Lưu
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default OrderHistory;