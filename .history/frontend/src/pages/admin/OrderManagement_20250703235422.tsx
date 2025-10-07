import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { debounce } from 'lodash';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarOrder from '../../components/admin/AdminSidebarOrder';
import OrderEditModal from '../../components/admin/OrderEditModal';
import NavbarAdmin from '../../components/admin/NavbarAdmin';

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
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchMenu();
      fetchOrders(activeTab);
    }
  }, [user, navigate, location, activeTab]);

  const fetchMenu = debounce(async () => {
    try {
      const response = await axios.get('/api/admin/order/menu', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(response.data.items || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  }, 500);

  const fetchOrders = debounce(async (tab: string) => {
    try {
      let endpoint = '/api/admin/order/orders';
      if (tab === 'todayOrders') {
        endpoint = '/api/admin/order/orders/today';
      } else if (tab === 'historyOrders') {
        endpoint = '/api/admin/order/orders/history';
      }
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  }, 500);

  const handleMenuUpdate = () => {
    fetchMenu();
  };

  const handleOrderUpdate = () => {
    fetchOrders(activeTab);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <>
      <NavbarAdmin />
      <div className="flex flex-col md:flex-row h-[calc(100vh-4rem)] pt-16">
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
    </>
  );
};

export default OrderManagement;
