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
  const [activeTab, setActiveTab] = useState<'todayOrders' | 'historyOrders'>('todayOrders');

  const token = localStorage.getItem('token');

  // Kiểm tra quyền truy cập
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchInitialData();
    }
  }, [user]);

  // Fetch khi chuyển tab
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchOrders(activeTab);
    }
  }, [activeTab]);

  const fetchInitialData = async () => {
    await Promise.all([fetchMenu(), fetchOrders(activeTab)]);
  };

  const fetchMenu = async () => {
    try {
      const response = await axios.get('/api/admin/order/menu', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(response.data.items || []);
    } catch (error) {
      console.error('Lỗi khi tải menu:', error);
    }
  };

  const fetchOrders = async (tab: string) => {
    try {
      let endpoint = '/api/admin/order/orders';
      if (tab === 'todayOrders') endpoint = '/api/admin/order/orders/today';
      if (tab === 'historyOrders') endpoint = '/api/admin/order/orders/history';

      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Lỗi khi tải đơn hàng:', error);
    }
  };

  const handleOrderUpdate = () => {
    fetchOrders(activeTab);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
  };

  const handleTabChange = (tab: 'todayOrders' | 'historyOrders') => {
    setActiveTab(tab);
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <AdminSidebarOrder
        activeTab={activeTab}
        onTabChange={handleTabChange}
        menuItems={menuItems}
        orders={orders}
        setMenuItems={setMenuItems}
        setOrders={setOrders}
        onMenuUpdate={fetchMenu}
        onOrderUpdate={handleOrderUpdate}
        onEditOrder={handleEditOrder}
      />

      {/* Modal */}
      {selectedOrder && (
        <OrderEditModal
          order={selectedOrder}
          menuItems={menuItems}
          onClose={() => setSelectedOrder(null)}
          onSave={handleOrderUpdate}
        />
      )}
    </div>
  );
};

export default OrderManagement;
