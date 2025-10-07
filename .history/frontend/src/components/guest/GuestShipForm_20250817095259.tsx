import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { MenuItem } from '../../types/types';

interface GuestShipFormProps {
  onShipUpdate: (orderId: string | null) => void;
}

const GuestShipForm: React.FC<GuestShipFormProps> = ({ onShipUpdate }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<{ item: string; quantity: number }[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phoneNumber: '',
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${BASE_URL}/api/guest/ship/menu`);
        const items = res.data.menuItems.map((item: MenuItem) => ({
          ...item,
          image: item.image ? `${BASE_URL}${item.image}` : '/images/placeholder.jpg',
        }));
        setMenuItems(items);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải menu.');
      } finally {
        setLoading(false);
      }
    };

    const fetchCurrentOrder = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/guest/order/current`);
        const order = res.data.order;
        if (order) {
          setSelectedItems(order.items || []);
          setTotalAmount(order.totalAmount || 0);
          setFormData({
            name: order.customerName || '',
            address: order.address || '',
            phoneNumber: order.phoneNumber || '',
          });
        }
      } catch (err: any) {
        // Ignore if no current order
      }
    };

    fetchMenu();
    fetchCurrentOrder();
  }, []);

  const handleAddItem = async (itemId: string) => {
    try {
      setError(null);
      await axios.post(`${BASE_URL}/api/guest/ship/add-item`, { itemId, quantity: 1 });
      const res = await axios.get(`${BASE_URL}/api/guest/ship/current`);
      const order = res.data.order;
      setSelectedItems(order.items || []);
      setTotalAmount(order.totalAmount || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể thêm món.');
    }
  };

  const handleQuantityChange = async (itemId: string, quantity: number) => {
    try {
      setError(null);
      if (quantity <= 0) {
        await handleDeleteItem(itemId);
        return;
      }
      await axios.put(`${BASE_URL}/api/guest/ship/update-quantity`, { itemId, quantity });
      const res = await axios.get(`${BASE_URL}/api/guest/ship/current`);
      const order = res.data.order;
      setSelectedItems(order.items || []);
      setTotalAmount(order.totalAmount || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể cập nhật số lượng.');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    try {
      setError(null);
      await axios.delete(`${BASE_URL}/api/guest/ship/remove-item/${itemId}`);
      const res = await axios.get(`${BASE_URL}/api/guest/ship/current`);
      const order = res.data.order;
      setSelectedItems(order?.items || []);
      setTotalAmount(order?.totalAmount || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xóa món.');
    }
  };

  const handleConfirm = async () => {
    if (!selectedItems.length) {
      setError('Vui lòng chọn ít nhất một món.');
      return;
    }
    if (!formData.name || !formData.address || !formData.phoneNumber) {
      setError('Vui lòng điền đầy đủ thông tin giao hàng.');
      return;
    }
    try {
      setError(null);
      setLoading(true);
      await axios.put(`${BASE_URL}/api/guest/ship/update-info`, formData);
      const res = await axios.post(`${BASE_URL}/api/guest/ship/confirm`);
      setSuccessMessage(`Đặt hàng thành công! Order ID: ${res.data.order._id}. Lưu ID này để hủy hoặc kiểm tra trạng thái.`);
      setSelectedItems([]);
      setTotalAmount(0);
      setFormData({ name: '', address: '', phoneNumber: '' });
      setIsModalOpen(false);
      onShipUpdate(res.data.order._id);
      toast.success('Đặt hàng thành công!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xác nhận đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  const getQuantity = (itemId: string) => {
    const item = selectedItems.find((i) => i.item === itemId);
    return item ? item.quantity : 0;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Đặt hàng giao tận nơi</h2>
      {successMessage && <p className="text-green-500 bg-green-100 p-2 rounded mb-4">{successMessage}</p>}
      {error && <p className="text-red-500 bg-red-100 p-2 rounded mb-4">{error}</p>}
      {loading ? (
        <p className="text-gray-600">Đang tải...</p>
      ) : (
        <div className="space-y-6">
          {/* Menu items */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => (
              <div key={item._id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-40 object-cover rounded mb-2"
                  onError={(e) => (e.currentTarget.src = '/images/placeholder.jpg')}
                />
                <p className="font-medium text-amber-800">{item.name}</p>
                <p className="text-sm text-gray-600">{item.price.toLocaleString('vi-VN')} đ</p>
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="number"
                    min="0"
                    value={getQuantity(item._id)}
                    onChange={(e) => handleQuantityChange(item._id, parseInt(e.target.value) || 0)}
                    onFocus={(e) => e.target.select()}
                    className="w-16 px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <button
                    onClick={() => handleAddItem(item._id)}
                    className="flex-1 bg-amber-600 text-white py-1 rounded hover:bg-amber-700"
                  >
                    Thêm
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Shipping info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin giao hàng</h3>
            <input
              type="text"
              placeholder="Họ và tên"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-amber-500"
            />
            <input
              type="text"
              placeholder="Địa chỉ giao hàng"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-amber-500"
            />
            <input
              type="tel"
              placeholder="Số điện thoại"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Cart button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="fixed bottom-4 right-4 bg-amber-600 text-white p-3 rounded-full shadow-lg hover:bg-amber-700"
          >
            <span className="flex items-center gap-2">
              🛒 Giỏ hàng
              {selectedItems.length > 0 && (
                <span className="bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                  {selectedItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </span>
          </button>

          {/* Cart modal */}
          <AnimatePresence>
            {isModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
              >
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="bg-white rounded-lg p-6 w-full max-w-md"
                >
                  <h3 className="text-lg font-bold mb-4">Giỏ hàng</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedItems.map((item) => {
                      const menuItem = menuItems.find((m) => m._id === item.item);
                      return (
                        <div key={item.item} className="flex items-center border p-2 rounded-lg bg-amber-50">
                          <img
                            src={menuItem?.image}
                            alt={menuItem?.name}
                            className="w-12 h-12 object-cover rounded mr-2"
                            onError={(e) => (e.currentTarget.src = '/images/placeholder.jpg')}
                          />
                          <div className="flex-1">
                            <p className="font-medium text-amber-800">{menuItem?.name}</p>
                            <p className="text-sm text-gray-600">
                              {item.quantity} x {menuItem?.price.toLocaleString('vi-VN')} đ
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={item.quantity}
                              onChange={(e) => handleQuantityChange(item.item, parseInt(e.target.value) || 0)}
                              onFocus={(e) => e.target.select()}
                              className="w-16 px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            <button
                              onClick={() => handleDeleteItem(item.item)}
                              className="p-1 text-red-500 hover:text-red-700"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="font-bold mt-4">Tổng: {totalAmount.toLocaleString('vi-VN')} đ</p>
                  <button
                    onClick={handleConfirm}
                    disabled={loading}
                    className="w-full mt-4 bg-amber-600 text-white py-3 rounded-lg font-semibold hover:bg-amber-700 transition disabled:bg-gray-400"
                  >
                    {loading ? 'Đang xử lý...' : 'Xác nhận đơn hàng'}
                  </button>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="w-full mt-2 text-gray-600"
                  >
                    Đóng
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default GuestShipForm;