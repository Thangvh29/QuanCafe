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
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể thêm món.');
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      const response = await axios.put(
        '/api/user/order/update-quantity',
        { itemId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(response.data.order);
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

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn món</h2>

      {/* Danh sách món */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(groupedItems).map(([type, subtypes]) => (
          <div key={type} className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2 capitalize">{type}</h3>
            {Object.entries(subtypes).map(([subtype, items]) => (
              <div key={subtype}>
                <h4 className="text-lg font-medium mb-2 capitalize">{subtype}</h4>
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between border rounded-lg p-2 shadow-sm hover:shadow-md transition"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-gray-600">
                            {item.price.toLocaleString('vi-VN')} VND
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleAddItem(item._id)}
                        className="bg-amber-600 text-white px-3 py-1 rounded hover:bg-amber-700 transition"
                      >
                        Thêm
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Nút mở giỏ hàng */}
      <button
        onClick={() => setShowCart(true)}
        className="fixed bottom-4 right-4 bg-amber-600 text-white p-4 rounded-full shadow-lg flex items-center gap-2"
      >
        <ShoppingCart />
        {currentOrder?.items.length
          ? `(${currentOrder.items.reduce((sum, i) => sum + i.quantity, 0)})`
          : ''}
      </button>

      {/* Modal giỏ hàng */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Giỏ hàng</h3>
            {currentOrder?.items.length ? (
              currentOrder.items.map((orderItem: any) => {
                const menuItem =
                  menuItems.find(
                    (m) =>
                      m._id === orderItem.item?._id ||
                      m._id === orderItem.item
                  ) || orderItem.item;

                return (
                  <div
                    key={orderItem.item._id || orderItem.item}
                    className="flex items-center justify-between mb-3 border-b pb-2"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={menuItem?.image}
                        alt={menuItem?.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <p className="font-medium">
                          {menuItem?.name} x {orderItem.quantity}
                        </p>
                        <p className="text-sm text-gray-600">
                          {(menuItem?.price || 0).toLocaleString('vi-VN')} VND
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleUpdateQuantity(
                            orderItem.item._id || orderItem.item,
                            orderItem.quantity - 1
                          )
                        }
                        className="p-1 bg-gray-200 rounded"
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        onClick={() =>
                          handleUpdateQuantity(
                            orderItem.item._id || orderItem.item,
                            orderItem.quantity + 1
                          )
                        }
                        className="p-1 bg-gray-200 rounded"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        onClick={() =>
                          handleRemoveItem(orderItem.item._id || orderItem.item)
                        }
                        className="p-1 bg-red-200 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500">Chưa có món nào.</p>
            )}

            <p className="font-bold mt-4">
              Tổng: {currentOrder?.totalAmount.toLocaleString('vi-VN')} VND
            </p>
            <button
              onClick={handleApplyVoucher}
              className="bg-green-600 text-white px-4 py-2 rounded mt-2 w-full hover:bg-green-700 transition"
            >
              Sử dụng Voucher
            </button>
            <button
              onClick={handleConfirm}
              className="bg-amber-600 text-white px-4 py-2 rounded mt-2 w-full hover:bg-amber-700 transition"
            >
              Xác nhận
            </button>
            <button
              onClick={() => setShowCart(false)}
              className="text-gray-600 mt-2 w-full"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderMenu;
