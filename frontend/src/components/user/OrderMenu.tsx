import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import type { MenuItem, Order } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';
import { useNavigate } from 'react-router-dom';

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
      setCurrentOrder(response.data.order || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải đơn hàng hiện tại.');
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
      setError(null);
      await axios.post(
        '/api/user/order/add-item',
        { itemId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể thêm món.');
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      setError(null);
      if (quantity <= 0) {
        await handleRemoveItem(itemId);
        return;
      }
      await axios.put(
        '/api/user/order/update-quantity',
        { itemId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể cập nhật số lượng.');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      setError(null);
      await axios.delete(
        `/api/user/order/remove-item/${itemId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xóa món.');
    }
  };

  const handleApplyVoucher = async () => {
    try {
      setError(null);
      const voucherCode = prompt('Nhập mã voucher:');
      if (!voucherCode) return;
      await axios.put(
        '/api/user/order/apply-voucher',
        { voucherCode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể áp dụng voucher.');
    }
  };

  const handleConfirm = async () => {
    try {
      setError(null);
      await axios.put(
        '/api/user/order/confirm',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowCart(false);
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xác nhận đơn.');
    }
  };

  const groupedItems = menuItems.reduce(
    (acc: { [key: string]: { [key: string]: MenuItem[] } }, item) => {
      if (!acc[item.type]) acc[item.type] = {};
      if (!acc[item.type][item.subtype]) acc[item.type][item.subtype] = [];
      acc[item.type][item.subtype].push(item);
      return acc;
    },
    {}
  );

  const getOrderItem = (itemId: string) =>
    currentOrder?.items.find((i: any) => i.item?._id === itemId || i.item === itemId);

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn món</h2>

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
                      className="bg-white p-3 rounded-lg shadow flex flex-col"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-28 object-cover rounded"
                        />
                      )}
                      <div className="flex-1 flex flex-col mt-2">
                        <p className="font-semibold text-base">{item.name}</p>
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {item.description}
                        </p>
                        <p className="text-sm font-medium text-amber-700 mt-1">
                          {item.price.toLocaleString('vi-VN')} VND
                        </p>
                        <a
                          href={`/menu/${item._id}`}
                          className="text-xs text-blue-600 hover:underline mt-1"
                        >
                          Xem chi tiết
                        </a>

                        <div className="mt-auto pt-2 flex justify-end">
                          {orderItem ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(item._id, orderItem.quantity - 1)
                                }
                                className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="text-sm font-medium">{orderItem.quantity}</span>
                              <button
                                onClick={() =>
                                  handleUpdateQuantity(item._id, orderItem.quantity + 1)
                                }
                                className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                              >
                                <Plus size={14} />
                              </button>
                              <button
                                onClick={() => handleRemoveItem(item._id)}
                                className="p-1 bg-red-200 rounded hover:bg-red-300"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAddItem(item._id)}
                              className="bg-amber-600 text-white px-3 py-1 rounded text-sm hover:bg-amber-700"
                            >
                              Thêm
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ))}

      <button
        onClick={() => setShowCart(true)}
        className="fixed bottom-4 right-4 bg-amber-600 text-white p-4 rounded-full shadow-lg hover:bg-amber-700"
      >
        <ShoppingCart size={24} />
        {currentOrder?.items.length
          ? ` (${currentOrder.items.reduce((sum, i) => sum + i.quantity, 0)})`
          : ''}
      </button>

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
                        <p className="text-xs text-gray-500 line-clamp-1">
                          {menuItem?.description}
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
              Tổng: {(currentOrder?.totalAmount || 0).toLocaleString('vi-VN')} VND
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
