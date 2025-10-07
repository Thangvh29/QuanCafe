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
        if (response.data.order && !response.data.order.items.length) {
          // Toast or alert
          alert('Không có món trong đơn. Vui lòng thêm món!');
        }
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
      const response = await axios.delete(`/api/user/order/remove-item/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(response.data.order);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xóa món.');
    }
  };

  const handleApplyVoucher = () => {
    navigate('/voucher'); // Chuyển đến voucher page
  };

  const handleConfirm = async () => {
    try {
      const response = await axios.put('/api/user/order/confirm', {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(response.data.order);
      alert('Đơn hàng xác nhận thành công!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể xác nhận đơn.');
    }
  };

  // Sắp xếp menu theo subtype
  const groupedMenu = menuItems.reduce((acc, item) => {
    acc[item.subtype] = acc[item.subtype] || [];
    acc[item.subtype].push(item);
    return acc;
  }, {});

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      {/* List món theo subtype */}
      {Object.keys(groupedMenu).map((subtype) => (
        <div key={subtype} className="mb-6">
          <h2 className="font-bold text-lg mb-2">{subtype}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {groupedMenu[subtype].map((item) => (
              <div key={item._id} className="bg-white shadow p-4 rounded">
                <p className="font-medium">{item.name}</p>
                <p className="text-gray-500">{item.price.toLocaleString('vi-VN')} VND</p>
                <button onClick={() => handleAddItem(item._id)} className="bg-amber-600 text-white px-2 py-1 rounded mt-2">
                  Thêm
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Cart */}
      <button onClick={() => setShowCart(true)} className="fixed bottom-4 right-4 bg-amber-600 text-white p-4 rounded-full">
        <ShoppingCart />
      </button>

      {showCart && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h2 className="font-bold mb-4">Giỏ hàng</h2>
            {currentOrder?.items.length ? (
              currentOrder.items.map((orderItem) => (
                <div key={orderItem.item._id} className="flex justify-between mb-2">
                  <p>{orderItem.item.name} x {orderItem.quantity}</p>
                  <div className="flex gap-2">
                    <button onClick={() => handleUpdateQuantity(orderItem.item._id, orderItem.quantity - 1)}><Minus size={14} /></button>
                    <button onClick={() => handleUpdateQuantity(orderItem.item._id, orderItem.quantity + 1)}><Plus size={14} /></button>
                    <button onClick={() => handleRemoveItem(orderItem.item._id)}><Trash2 size= {14} /></button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">Chưa có món nào. Vui lòng thêm món!</p>
            )}
            <p className="font-bold mt-4">Tổng: {currentOrder?.totalAmount.toLocaleString('vi-VN')} VND</p>
            <button onClick={handleApplyVoucher} className="bg-green-600 text-white px-4 py-2 rounded mt-2 w-full">
              Sử dụng Voucher
            </button>
            <button onClick={handleConfirm} disabled={!currentOrder?.items.length} className="bg-amber-600 text-white px-4 py-2 rounded mt-2 w-full">
              Xác nhận
            </button>
            <button onClick={() => setShowCart(false)} className="text-gray-600 mt-2 w-full">
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderMenu;