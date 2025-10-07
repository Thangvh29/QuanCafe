import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import MenuManagement from '../../components/admin/MenuManagement';
import OrderList from '../../components/admin/OrderList';
import OrderEditModal from '../../components/admin/OrderEditModal';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
}

interface OrderItem {
  item: string;
  quantity: number;
}

interface Order {
  _id?: string;
  tableNumber: number;
  customerName: string;
  orderTime: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

const OrderManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    // Kiểm tra vai trò khi component mount
    if (!user || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchMenu();
      fetchOrders();
    }
  }, [user, navigate, location]);

  const fetchMenu = async () => {
    try {
      const response = await axios.get('/api/admin/order/menu', { // Cập nhật từ /personnel/menu thành /order/menu
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(response.data.items || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/admin/order/orders', { // Cập nhật từ /personnel/orders thành /order/orders
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleMenuUpdate = () => {
    fetchMenu();
  };

  const handleOrderUpdate = () => {
    fetchOrders();
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
  };

  if (!user || user.role !== 'admin') return null; // Tránh render nếu không phải admin

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-semibold text-gray-800 border-b pb-2">Quản lý đơn hàng</h1>
      <MenuManagement onMenuUpdate={handleMenuUpdate} />
      <OrderList menuItems={menuItems} onOrderUpdate={handleOrderUpdate} onEditOrder={handleEditOrder} />
      <OrderEditModal
        order={selectedOrder}
        menuItems={menuItems}
        onClose={() => setSelectedOrder(null)}
        onSave={handleOrderUpdate}
      />
    </div>
  );
};

export default OrderManagement;