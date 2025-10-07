import React, { useState, useEffect } from 'react';
import axios from 'axios';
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
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchMenu();
    fetchOrders();
  }, [token]);

  const fetchMenu = async () => {
    try {
      const response = await axios.get('/api/admin/personnel/menu', {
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
      const response = await axios.get('/api/admin/personnel/orders', {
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