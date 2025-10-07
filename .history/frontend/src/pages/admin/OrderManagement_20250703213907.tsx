import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebar from '../../components/admin/AdminSidebarOrder';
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
  const [activeTab, setActiveTab] = useState<'orders' | 'menu'>('orders'); // Tab mặc định là orders
  const token = localStorage.getItem('token');

  useEffect(() => {
    console.log('OrderManagement mounted - user:', user, 'token:', token); // Debug
    if (!user || !user.role || user.role !== 'admin') {
      console.log('Redirecting to /login due to role check:', user); // Debug
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchMenu();
      fetchOrders();
    }
  }, [user, navigate, location]);

  const fetchMenu = async () => {
    try {
      console.log('Fetching menu with token:', token); // Debug
      const response = await axios.get('/api/admin/order/menu', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(response.data.items || []);
      console.log('Menu fetched:', response.data.items); // Debug
    } catch (error) {
      console.error('Error fetching menu items:', error); // Debug
    }
  };

  const fetchOrders = async () => {
    try {
      console.log('Fetching orders with token:', token); // Debug
      const response = await axios.get('/api/admin/order/orders', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
      console.log('Orders fetched:', response.data.orders); // Debug
    } catch (error) {
      console.error('Error fetching orders:', error); // Debug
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

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex h-screen">
      <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1 p-6 overflow-auto">
        <h1 className="text-2xl font-semibold text-gray-800 border-b pb-2 mb-4">Quản lý {activeTab === 'orders' ? 'đơn hàng' : 'món'}</h1>
        {activeTab === 'orders' ? (
          <OrderList menuItems={menuItems} onOrderUpdate={handleOrderUpdate} onEditOrder={handleEditOrder} />
        ) : (
          <MenuManagement onMenuUpdate={handleMenuUpdate} />
        )}
        <OrderEditModal
          order={selectedOrder}
          menuItems={menuItems}
          onClose={() => setSelectedOrder(null)}
          onSave={handleOrderUpdate}
        />
      </div>
    </div>
  );
};

export default OrderManagement;