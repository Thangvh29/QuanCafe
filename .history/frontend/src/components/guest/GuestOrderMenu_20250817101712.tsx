import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import type { MenuItem, Order } from '../../types/types';

interface GuestOrderMenuProps {
  onOrderUpdate: (order: Order | null) => void;
}

const GuestOrderMenu: React.FC<GuestOrderMenuProps> = ({ onOrderUpdate }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchCurrentOrder = async () => {
    try {
      const response = await axios.get('/api/guest/order/current');
      setCurrentOrder(response.data.order || null);
      onOrderUpdate(response.data.order || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải đơn hàng hiện tại.');
    }
  };

  useEffect(() => {
  const fetchMenu = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/guest/order/menu');
      setMenuItems(response.data.menuItems || []);

      // 👉 Log ra để kiểm tra xem key ID của item là gì (_id hay id)
      console.log("Menu Items fetched:", response.data.menuItems);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể tải menu.');
    } finally {
      setLoading(false);
    }
  };

  fetchMenu();
  fetchCurrentOrder();
}, []);


  const handleAddItem = async (itemId: string) => {
  try {
    setError(null);
    console.log("👉 Gửi lên itemId:", itemId); // log để debug
    const response = await axios.post('/api/guest/order/add-item', { 
      itemId: itemId, 
      quantity: 1 
    });
    console.log("✅ Thêm món thành công:", response.data);
    await fetchCurrentOrder();
  } catch (err: any) {
    console.error("❌ Lỗi thêm món:", err.response?.data);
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
      await axios.put('/api/guest/order/update-quantity', { itemId, quantity });
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể cập nhật số lượng.');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      setError(null);
      await axios.delete(`/api/guest/order/remove-item/${itemId}`);
      await fetchCurrentOrder();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xóa món.');
    }
  };

const handleConfirm = async () => {
  if (!currentOrder || !currentOrder.items.length) {
    setError('Giỏ hàng trống. Vui lòng thêm món.');
    return;
  }
  if (!customerName || !phoneNumber) {
    setError('Vui lòng nhập tên và số điện thoại.');
    return;
  }
  try {
    setError(null);
    const response = await axios.post('/api/guest/order/confirm', {
      customerName,
      guestPhone: phoneNumber, // 👈 chỉ còn guestPhone
    });
    setSuccessMessage(
      `Đặt hàng thành công! Order ID: ${response.data.order._id}. Lưu ID này để hủy nếu cần.`
    );
    setCurrentOrder(null);
    setCustomerName('');
    setPhoneNumber('');
    setShowCart(false);
    onOrderUpdate(null);
  } catch (err: any) {
    setError(err.response?.data?.message || 'Không thể xác nhận đơn hàng.');
  }
};



  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Chọn món</h2>
      {successMessage && <p className="text-green-500 bg-green-100 p-2 rounded mb-4">{successMessage}</p>}
      {error && <p className="text-red-500 bg-red-100 p-2 rounded mb-4">{error}</p>}
      {loading ? (
        <p className="text-gray-600">Đang tải menu...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuItems.map((item) => (
            <div key={item._id} className="border rounded-lg p-4 shadow-sm hover:shadow-md transition">
              {item.image && <img src={item.image} alt={item.name} className="w-full h-40 object-cover rounded mb-2" />}
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-sm text-gray-600">{item.description}</p>
              <p className="font-bold text-red-600">{item.price.toLocaleString('vi-VN')} VND</p>
              <button
                onClick={() => handleAddItem(item._id)}
                className="mt-2 bg-amber-600 text-white px-4 py-2 rounded w-full hover:bg-amber-700"
              >
                Thêm vào giỏ
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Cart button */}
      <button
        onClick={() => setShowCart(true)}
        className="fixed bottom-4 right-4 bg-amber-600 text-white p-3 rounded-full shadow-lg hover:bg-amber-700"
      >
        <ShoppingCart size={24} />
        {currentOrder?.items.length ? (
          <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
            {currentOrder.items.length}
          </span>
        ) : null}
      </button>

      {/* Cart modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Giỏ hàng</h3>
            {currentOrder?.items.length ? (
              currentOrder.items.map((orderItem) => (
                <div key={orderItem.item._id || orderItem.item} className="flex justify-between items-center mb-2">
                  <div>
                    <p className="font-medium">{orderItem.item.name}</p>
                    <p className="text-sm text-gray-500">
                      {orderItem.quantity} x {orderItem.item.price.toLocaleString('vi-VN')} VND
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateQuantity(orderItem.item._id || orderItem.item, orderItem.quantity - 1)}
                      className="p-1 bg-gray-200 rounded"
                    >
                      <Minus size={14} />
                    </button>
                    <span>{orderItem.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(orderItem.item._id || orderItem.item, orderItem.quantity + 1)}
                      className="p-1 bg-gray-200 rounded"
                    >
                      <Plus size={14} />
                    </button>
                    <button
                      onClick={() => handleRemoveItem(orderItem.item._id || orderItem.item)}
                      className="p-1 bg-red-200 rounded"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">Chưa có món nào.</p>
            )}
            <p className="font-bold mt-4">Tổng: {(currentOrder?.totalAmount || 0).toLocaleString('vi-VN')} VND</p>
            <div className="mt-4 space-y-2">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Tên khách hàng"
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Số điện thoại"
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <button
              onClick={handleConfirm}
              className="bg-amber-600 text-white px-4 py-2 rounded mt-4 w-full hover:bg-amber-700"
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

export default GuestOrderMenu;