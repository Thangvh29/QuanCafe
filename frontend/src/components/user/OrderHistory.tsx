import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Edit, Minus, Plus } from 'lucide-react';
import type { Order, MenuItem } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const OrderHistory: React.FC = () => {
  const { token } = useAuth();
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [pastOrders, setPastOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editItems, setEditItems] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Lấy đơn đang thực hiện
        const activeRes = await axios.get('/api/user/order/active', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setActiveOrders(activeRes.data.orders || []);

        // Lấy lịch sử order
        const historyRes = await axios.get('/api/user/order/history', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPastOrders(historyRes.data.orders || []);

        // Lấy menu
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
    const interval = setInterval(fetchData, 60 * 1000); // refresh mỗi phút
    return () => clearInterval(interval);
  }, [token]);

  const handleCancel = async (orderId: string) => {
    if (!window.confirm('Bạn chắc muốn hủy đơn này?')) return;
    try {
      await axios.put(
        '/api/user/order/cancel',
        { orderId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActiveOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể hủy đơn.');
    }
  };

  const handleEdit = (order: Order) => {
    setEditingOrder(order);
    setEditItems(order.items.map((i) => ({ ...i })));
  };

  const updateQuantity = (itemId: string, qty: number) => {
    setEditItems((prev) =>
      prev.map((i) =>
        i.item === itemId || i.item?._id === itemId
          ? { ...i, quantity: Math.max(1, qty) }
          : i
      )
    );
  };

  const removeItem = (itemId: string) => {
    setEditItems((prev) =>
      prev.filter((i) => !(i.item === itemId || i.item?._id === itemId))
    );
  };

  const handleSaveEdit = async () => {
    try {
      const response = await axios.put(
        '/api/user/order/change',
        {
          orderId: editingOrder?._id,
          items: editItems.map((i) => ({
            itemId: i.item?._id || i.item,
            quantity: i.quantity,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Cập nhật lại danh sách active
      setActiveOrders((prev) =>
        prev.map((o) =>
          o._id === response.data.order._id ? response.data.order : o
        )
      );

      setEditingOrder(null);
      setEditItems([]);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể lưu thay đổi.');
    }
  };

  const getMenuInfo = (id: string) =>
    menuItems.find((m) => m._id === id) || null;

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-10">
      {/* Đơn đang thực hiện */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Đơn đang thực hiện</h2>
        {activeOrders.length === 0 ? (
          <p className="text-gray-500">Không có đơn nào đang thực hiện.</p>
        ) : (
          activeOrders.map((order) => (
            <div
              key={order._id}
              className="bg-blue-50 p-4 rounded-lg shadow space-y-2"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold">Đơn #{order._id}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.orderTime).toLocaleString('vi-VN')}
                  </p>
                  <p className="text-sm text-gray-700">
                    Bàn: <span className="font-medium">{order.tableNumber || 'Chưa chọn'}</span>
                  </p>
                  <p>
                    Trạng thái: <span className="font-medium">{order.status}</span>
                  </p>
                  <p className="font-bold text-red-600">
                    Tổng: {order.totalAmount.toLocaleString('vi-VN')} VND
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(order)}
                    className="bg-amber-600 text-white px-3 py-1 rounded"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleCancel(order._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Khi edit */}
              {editingOrder?._id === order._id && (
                <div className="mt-3 border-t pt-3 space-y-3">
                  {editItems.map((i) => {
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
                            <p className="font-medium">{menuItem?.name}</p>
                            <p className="text-sm text-gray-500">
                              {(menuItem?.price || 0).toLocaleString('vi-VN')} VND
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <button
                            onClick={() =>
                              updateQuantity(i.item._id || i.item, i.quantity - 1)
                            }
                            className="p-1 bg-gray-200 rounded"
                          >
                            <Minus size={14} />
                          </button>
                          <span>{i.quantity}</span>
                          <button
                            onClick={() =>
                              updateQuantity(i.item._id || i.item, i.quantity + 1)
                            }
                            className="p-1 bg-gray-200 rounded"
                          >
                            <Plus size={14} />
                          </button>
                          <button
                            onClick={() => removeItem(i.item._id || i.item)}
                            className="p-1 bg-red-200 rounded"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  <button
                    onClick={handleSaveEdit}
                    className="bg-green-600 text-white px-4 py-2 rounded w-full hover:bg-green-700"
                  >
                    Lưu thay đổi
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Lịch sử order */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Lịch sử đơn hàng</h2>
        {pastOrders.length === 0 ? (
          <p className="text-gray-500">Chưa có lịch sử đơn hàng.</p>
        ) : (
          pastOrders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-4 rounded-lg shadow space-y-2"
            >
              <p className="font-bold">Đơn #{order._id}</p>
              <p className="text-sm text-gray-500">
                {new Date(order.orderTime).toLocaleString('vi-VN')}
              </p>
              <p className="text-sm text-gray-700">
                Bàn: <span className="font-medium">{order.tableNumber || 'Chưa chọn'}</span>
              </p>
              <p>Trạng thái: <span className="font-medium">{order.status}</span></p>
              <p className="font-bold text-red-600">
                Tổng: {order.totalAmount.toLocaleString('vi-VN')} VND
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
