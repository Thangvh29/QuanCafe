import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { debounce } from 'lodash';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarShip from '../../components/admin/AdminSidebarShip';
import { toast } from 'react-toastify';

interface MenuItem {
  _id: string;
  name: string;
  image: string;
  description: string;
  type: string;
}

interface Order {
  _id: string;
  customerName: string;
  tableNumber: number;
  items: { item: MenuItem; quantity: number }[];
}

interface Shipping {
  _id: string;
  shippingTime: string;
  address: string;
  phoneNumber: string;
  status: 'accepted' | 'assigned' | 'in_progress' | 'delivering' | 'success' | 'failed';
  orderId: Order;
}

interface OrderOption {
  _id: string;
  customerName: string;
  tableNumber: number;
}

const ShipManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'create' | 'management' | 'history'>('management');
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchOrders();
      if (activeTab !== 'create') {
        fetchShippings(activeTab);
      }
    }
  }, [user, navigate, location, activeTab]);

  const fetchOrders = debounce(async () => {
    try {
      const response = await axios.get('/api/admin/order/', {
      const response = await axios.get('/api/admin/order/', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Lỗi khi tải danh sách đơn hàng');
    }
  }, 500);

  const fetchShippings = debounce(async (tab: string) => {
    try {
      const endpoint =
        tab === 'management'
          ? '/api/admin/ship/today'
          : '/api/admin/ship/history';
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setShippings(response.data.shippings || []);
    } catch (error) {
      console.error('Error fetching shippings:', error);
      toast.error('Lỗi khi tải danh sách đơn giao hàng');
    }
  }, 500);

  const handleShippingUpdate = () => {
    if (activeTab !== 'create') {
      fetchShippings(activeTab);
    }
  };

  const handleOrderUpdate = () => {
    fetchOrders();
  };

  const handleTabChange = (tab: 'create' | 'management' | 'history') => {
    setActiveTab(tab);
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] pt-0">
      <AdminSidebarShip
        activeTab={activeTab}
        onTabChange={handleTabChange}
        shippings={shippings}
        orders={orders}
        onShippingUpdate={handleShippingUpdate}
        onOrderUpdate={handleOrderUpdate}
      />
    </div>
  );
};

export default ShipManagementPage;