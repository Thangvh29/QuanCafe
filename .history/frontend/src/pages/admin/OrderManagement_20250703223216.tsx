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
  type: string;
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
  const [activeTab, setActiveTab] = useState<'orders' | 'menu'>('orders');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchMenu();
      fetchOrders();
    }
  }, [user, navigate, location]);

  const fetchMenu = async () => {
    try {
      const response = await axios.get('/api/admin/order/menu', {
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
      const response = await axios.get('/api/admin/order/orders', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const handleMenuUpdate = () => fetchMenu();
  const handleOrderUpdate = () => fetchOrders();
  const handleEditOrder = (order: Order) => setSelectedOrder(order);

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            {activeTab === 'orders' ? 'Quản lý đơn hàng' : 'Quản lý thực đơn'}
          </h1>
        </div>

        <div className="bg-white shadow-xl rounded-xl p-6">
          {activeTab === 'orders' ? (
            <OrderList
              orders={orders}
              menuItems={menuItems}
              onOrderUpdate={handleOrderUpdate}
              onEditOrder={handleEditOrder}
            />
          ) : (
            <MenuManagement
              menuItems={menuItems}
              onMenuUpdate={handleMenuUpdate}
            />
          )}
        </div>

        <OrderEditModal
          order={selectedOrder}
          menuItems={menuItems}
          onClose={() => setSelectedOrder(null)}
          onSave={handleOrderUpdate}
        />
      </main>
    </div>
  );
};

export default OrderManagement;