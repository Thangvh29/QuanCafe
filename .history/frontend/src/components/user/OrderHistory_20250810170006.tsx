import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Edit } from 'lucide-react';
import type { Order } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const OrderHistory: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError(null);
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

    if (token) fetchHistory();
  }, [token]);

  const handleCancel = async (orderId: string) => {
    if (!window.confirm('Hủy đơn?')) return;
    try {
      await axios.put('/api/user/order/cancel', {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể hủy.');
    }
  };

  const handleEdit = (order: Order) => {
    setEditingOrder(order);
  };

  const handleSaveEdit = async (updatedItems: any[]) => {
    try {
      const response = await axios.put('/api/user/order/change', { items: updatedItems }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders((prev) => prev.map((o) => o._id === response.data.order._id ? response.data.order : o));
      setEditingOrder(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể sửa.');
    }
  };

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Lịch sử gọi món</h2>
      {orders.length === 0 ? (
        <p className="text-gray-500">Chưa có lịch sử.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-4 rounded-lg shadow">
              <p className="font-bold">Đơn #{order._id}</p>
              <p>Trạng thái: {order.status}</p>
              <p>Tổng: {order.totalAmount.toLocaleString('vi-VN')} VND</p>
              {order.status === 'pending' && (
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleEdit(order)} className="bg-amber-600 text-white px-2 py-1 rounded"><Edit /></button>
                  <button onClick={() => handleCancel(order._id)} className="bg-red-600 text-white px-2 py-1 rounded"><Trash2 /></button>
                </div>
              )}
              {editingOrder?._id === order._id && (
                <div className="mt-4">
                  {/* Giao diện sửa đơn, tương tự cart */}
                  <button onClick={() => handleSaveEdit(/* updated items */[])} className="bg-green-600 text-white px-4 py-2 rounded">Lưu</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;