import React, { useState, useEffect } from 'react';
import axios from 'axios';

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
  onEditOrder: (order: Order) => void; // Thêm prop để mở modal
}

const OrderList: React.FC<OrderListProps> = ({ menuItems, onOrderUpdate, onEditOrder }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchOrders();
  }, [token]);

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

  const handleUpdateStatus = async (orderId: string, newStatus: 'pending' | 'completed' | 'cancelled') => {
    try {
      await axios.put(`/api/admin/personnel/orders/${orderId}`, { status: newStatus }, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      fetchOrders();
      onOrderUpdate();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Danh sách đơn hàng</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 text-left text-gray-700">
            <tr>
              <th className="px-4 py-2">Bàn số</th>
              <th className="px-4 py-2">Khách hàng</th>
              <th className="px-4 py-2">Món</th>
              <th className="px-4 py-2">Thời gian</th>
              <th className="px-4 py-2">Tổng tiền</th>
              <th className="px-4 py-2">Trạng thái</th>
              <th className="px-4 py-2">Trạng thái thanh toán</th>
              <th className="px-4 py-2">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order._id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{order.tableNumber}</td>
                  <td className="px-4 py-2">{order.customerName}</td>
                  <td className="px-4 py-2">
                    {order.items.map((item, index) => {
                      const menuItem = menuItems.find(i => i._id === item.item);
                      return menuItem ? `${menuItem.name} (x${item.quantity})` : '';
                    }).join(', ')}
                  </td>
                  <td className="px-4 py-2">{new Date(order.orderTime).toLocaleString()}</td>
                  <td className="px-4 py-2">{order.totalAmount.toLocaleString()} VND</td>
                  <td className="px-4 py-2">{order.status}</td>
                  <td className="px-4 py-2">{order.paymentStatus}</td>
                  <td className="px-4 py-2 space-x-2">
                    <button
                      onClick={() => onEditOrder(order)} // Kích hoạt modal
                      className="text-blue-600 hover:underline"
                    >
                      Sửa
                    </button>
                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id!, 'completed')}
                        className="text-green-600 hover:underline"
                      >
                        Hoàn thành
                      </button>
                    )}
                    {order.status !== 'cancelled' && (
                      <button
                        onClick={() => handleUpdateStatus(order._id!, 'cancelled')}
                        className="text-red-600 hover:underline"
                      >
                        Hủy
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="text-center px-4 py-6 text-gray-500">
                  Không có đơn hàng
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderList;