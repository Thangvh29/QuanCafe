import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthProvider';
import OrderEditModal from './OrderEditModal';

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

interface OrderListProps {
  menuItems: MenuItem[];
  onOrderUpdate: () => void;
  onEditOrder: (order: Order) => void;
}

const OrderList: React.FC<OrderListProps> = ({ menuItems, onOrderUpdate, onEditOrder }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const token = localStorage.getItem('token');

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/admin/order/orders', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setOrders(response.data.orders || []);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      if (error.response) {
        console.error('Server responded with:', error.response.data);
      } else if (error.request) {
        console.error('No response received:', error.request);
      } else {
        console.error('Error setting up request:', error.message);
      }
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchOrders();
    }
  }, [user]);

  const handleEdit = (order: Order) => {
    setSelectedOrder(order);
    onEditOrder(order);
  };

  const handleStatusChange = async (orderId: string, newStatus: 'pending' | 'completed' | 'cancelled') => {
    try {
      await axios.put(`/api/admin/order/orders/${orderId}`, { status: newStatus }, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      onOrderUpdate();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Danh sách đơn hàng</h2>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="border p-4 rounded-md">
            <p>Bàn số: {order.tableNumber}</p>
            <p>Khách hàng: {order.customerName}</p>
            <p>Thời gian: {new Date(order.orderTime).toLocaleString()}</p>
            <p>Tổng tiền: {order.totalAmount} VNĐ</p>
            <p>Trạng thái: {order.status}</p>
            <p>Trạng thái thanh toán: {order.paymentStatus}</p>
            <div>
              <button
                onClick={() => handleEdit(order)}
                className="mt-2 mr-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Sửa
              </button>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(order._id!, e.target.value as 'pending' | 'completed' | 'cancelled')}
                className="mt-2 px-2 py-1 border rounded"
              >
                <option value="pending">Đang chờ</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Hủy</option>
              </select>
            </div>
          </div>
        ))}
      </div>
      {selectedOrder && (
        <OrderEditModal
          order={selectedOrder}
          menuItems={menuItems}
          onClose={() => setSelectedOrder(null)}
          onSave={onOrderUpdate}
        />
      )}
    </div>
  );
};

export default OrderList;