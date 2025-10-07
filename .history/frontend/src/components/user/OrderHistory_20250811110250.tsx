import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2 } from 'lucide-react';
import type { Order, MenuItem } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const OrderHistory: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Lấy lịch sử order
        const orderRes = await axios.get('/api/user/order/history', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(orderRes.data.orders || []);

        // Lấy menu để map ảnh món
        const menuRes = await axios.get('/api/user/order/menu', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMenuItems(menuRes.data.menuItems || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải dữ liệu.');
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [token]);

  const getMenuInfo = (id: string) =>
    menuItems.find((m) => m._id === id) || null;

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Lịch sử gọi món</h2>
      {orders.length === 0 ? (
        <p className="text-gray-600">Chưa có lịch sử đơn hàng.</p>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            className="bg-white p-4 rounded-lg shadow space-y-2"
          >
            <div className="flex justify-between items-center">
              <div>
                <p>
                  Thời gian: {new Date(order.orderTime).toLocaleString('vi-VN')}
                </p>
                <p>
                  Bàn: {order.tableNumber || 'Chưa chọn'}
                </p>
                <p>
                  Trạng thái:{' '}
                  <span className="font-medium">{order.status}</span>
                </p>
                <p className="font-bold text-red-600">
                  Tổng: {order.totalAmount.toLocaleString('vi-VN')} VND
                </p>
              </div>
            </div>

            {/* Danh sách món */}
            <div className="mt-3 border-t pt-3 space-y-3">
              {order.items.map((i) => {
                const menuItem = getMenuInfo(i.item?._id || i.item) || i.item;
                return (
                  <div
                    key={i.item._id || i.item}
                    className="flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={menuItem?.image}
                        alt={menuItem?.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <p className="font-medium">{menuItem?.name} x {i.quantity}</p>
                        <p className="text-sm text-gray-500">
                          {(menuItem?.price || 0).toLocaleString('vi-VN')} VND
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default OrderHistory;