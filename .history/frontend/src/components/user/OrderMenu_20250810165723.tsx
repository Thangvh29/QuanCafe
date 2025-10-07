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
        setError(null);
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
      const response = await axios.post('/api/user/order/add-item', { itemId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(response.data.order);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể thêm món.');
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      const response = await axios.put('/api/user/order/update-quantity', { itemId, quantity }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(response.data.order);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể cập nhật số lượng.');
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const response = await axios.delete(`/api/user/order/remove-item/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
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
      const response = await axios.put('/api/user/order/confirm', {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(response.data.order);
      setShowCart(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xác nhận đơn.');
    }
  };

  const groupedItems = menuItems.reduce((acc: { [key: string]: { [key: string]: MenuItem[] } }, item) => {
    if (!acc[item.type]) acc[item.type] = {};
    if (!acc[item.type][item.subtype]) acc[item.type][item.subtype] = [];
    acc[item.type][item.subtype].push(item);
    return acc;
  }, {});

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn món</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(groupedItems).map(([type, subtypes]) => (
          <div key={type} className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2 capitalize">{type}</h3>
            {Object.entries(subtypes).map(([subtype, items]) => (
              <div key={subtype}>
                <h4 className="text-lg font-medium mb-1 capitalize">{subtype}</h4>
                {items.map((item) => (
                  <div key={item._id} className="border-b py-2 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.price.toLocaleString('vi-VN')} VND</p>
                    </div>
                    <button onClick={() => handleAddItem(item._id)} className="bg-amber-600 text-white px-2 py-1 rounded">
                      Thêm
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <button onClick={() => setShowCart(true)} className="fixed bottom-4 right-4 bg-amber-600 text-white p-4 rounded-full shadow-lg">
        <ShoppingCart />
        {currentOrder?.items.length ? ` (${currentOrder.items.length})` : ''}
      </button>
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Giỏ hàng</h3>
            {currentOrder?.items.map((orderItem: any) => (
              <div key={orderItem.item._id} className="flex justify-between items-center mb-2">
                <p>{orderItem.item.name} x {orderItem.quantity}</p>
                <div className="flex gap-2">
                  <button onClick={() => handleUpdateQuantity(orderItem.item._id, orderItem.quantity - 1)}><Minus /></button>
                  <button onClick={() => handleUpdateQuantity(orderItem.item._id, orderItem.quantity + 1)}><Plus /></button>
                  <button onClick={() => handleRemoveItem(orderItem.item._id)}><Trash2 /></button>
                </div>
              </div>
            ))}
            <p className="font-bold mt-4">Tổng: {currentOrder?.totalAmount.toLocaleString('vi-VN')} VND</p>
            <button onClick={handleApplyVoucher} className="bg-green-600 text-white px-4 py-2 rounded mt-2 w-full">Sử dụng Voucher</button>
            <button onClick={handleConfirm} className="bg-amber-600 text-white px-4 py-2 rounded mt-2 w-full">Xác nhận</button>
            <button onClick={() => setShowCart(false)} className="text-gray-600 mt-2 w-full">Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderMenu;