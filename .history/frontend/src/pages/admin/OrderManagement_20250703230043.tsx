import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarOrder from '../../components/admin/AdminSidebarOrder';
import OrderEditModal from '../../components/admin/OrderEditModal';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'food' | 'topping';
  subtype: string;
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
  const [activeTab, setActiveTab] = useState<string>('todayOrders');
  const token = localStorage.getItem('token');

  useEffect(() => {
    console.log('OrderManagement mounted - user:', user, 'token:', token);
    if (!user || !user.role || user.role !== 'admin') {
      console.log('Redirecting to /login due to role check:', user);
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchMenu();
      fetchOrders();
    }
  }, [user, navigate, location]);

  const fetchMenu = async () => {
    try {
      console.log('Fetching menu with token:', token);
      const response = await axios.get('/api/admin/order/menu', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(response.data.items || []);
      console.log('Menu fetched:', response.data.items);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      console.log('Fetching orders with token:', token);
      let endpoint = '/api/admin/order/orders';
      
      // Choose endpoint based on active tab
      if (activeTab === 'todayOrders') {
        endpoint = '/api/admin/order/orders/today';
      } else if (activeTab === 'historyOrders') {
        endpoint = '/api/admin/order/orders/history';
      }
      
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
      console.log('Orders fetched:', response.data.orders);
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

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // Fetch orders when tab changes
  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchOrders();
    }
  }, [activeTab]);

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex h-screen">
      <AdminSidebarOrder
        activeTab={activeTab}
        onTabChange={handleTabChange}
        menuItems={menuItems}
        orders={orders}
        setMenuItems={setMenuItems}
        setOrders={setOrders}
        onMenuUpdate={handleMenuUpdate}
        onOrderUpdate={handleOrderUpdate}
        onEditOrder={handleEditOrder}
      />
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