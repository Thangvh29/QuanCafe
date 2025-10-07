import React from 'react';
import axios from 'axios';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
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

interface OrderListProps {
  orders: Order[];
  menuItems: MenuItem[];
  onOrderUpdate: () => void;
  onEditOrder: (order: Order) => void;
}

const OrderList: React.FC<OrderListProps> = ({ orders = [], menuItems = [], onOrderUpdate, onEditOrder }) => {
  const token = localStorage.getItem('token');

  const handleEdit = (order: Order) => {
    onEditOrder(order);
  };

  const handleStatusChange = async (orderId: string, newStatus: 'pending' | 'completed' | 'cancelled') => {
    try {
      await axios.put(`/api/admin/order/orders/${orderId}`, 
        { status: newStatus },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      onOrderUpdate();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái đơn hàng');
    }
  };

  const handlePaymentStatusChange = async (orderId: string, newPaymentStatus: 'pending' | 'paid' | 'refunded') => {
    try {
      await axios.put(`/api/admin/order/orders/${orderId}`, 
        { paymentStatus: newPaymentStatus },
        {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      onOrderUpdate();
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái thanh toán');
    }
  };

  const getItemNames = (items: OrderItem[]) => {
    if (!items || items.length === 0) return 'Không có món';
    
    return items.map(i => {
      const menuItem = menuItems.find(m => m._id === i.item);
      const itemName = menuItem?.name || 'Món không xác định';
      return `${itemName} (x${i.quantity})`;
    }).join(', ');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'completed': return 'text-green-600 bg-green-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPaymentStatusColor = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'pending': return 'text-orange-600 bg-orange-50';
      case 'paid': return 'text-green-600 bg-green-50';
      case 'refunded': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatOrderTime = (orderTime: string) => {
    try {
      return new Date(orderTime).toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Thời gian không hợp lệ';
    }
  };

  if (!orders || orders.length === 0) {
    return (
      <div className="bg-white shadow-lg rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-6 text-gray-800">Danh sách đơn hàng</h2>
        <div className="text-center py-8">
          <p className="text-gray-500">Không có đơn hàng để hiển thị.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">
        Danh sách đơn hàng ({orders.length} đơn)
      </h2>
      
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="border border-gray-200 rounded-lg p-4 shadow-sm bg-gray-50 hover:shadow-md transition-shadow"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Bàn số:</span>
                  <span className="ml-2 font-semibold text-gray-900">{order.tableNumber}</span>
                </p>
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Khách hàng:</span>
                  <span className="ml-2 text-gray-900">{order.customerName}</span>
                </p>
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Thời gian:</span>
                  <span className="ml-2 text-gray-900">{formatOrderTime(order.orderTime)}</span>
                </p>
                <p className="text-sm">
                  <span className="font-medium text-gray-700">Tổng tiền:</span>
                  <span className="ml-2 text-red-600 font-semibold">
                    {order.totalAmount.toLocaleString('vi-VN')} VNĐ
                  </span>
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-700 mr-2">Trạng thái:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status === 'pending' && 'Đang chờ'}
                    {order.status === 'completed' && 'Hoàn thành'}
                    {order.status === 'cancelled' && 'Đã hủy'}
                  </span>
                </div>
                
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-700 mr-2">Thanh toán:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(order.paymentStatus)}`}>
                    {order.paymentStatus === 'pending' && 'Chờ thanh toán'}
                    {order.paymentStatus === 'paid' && 'Đã thanh toán'}
                    {order.paymentStatus === 'refunded' && 'Đã hoàn tiền'}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-3">
              <p className="text-sm font-medium text-gray-700 mb-1">Món đặt:</p>
              <p className="text-sm text-gray-600 bg-white p-2 rounded border">
                {getItemNames(order.items)}
              </p>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => handleEdit(order)}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sửa đơn hàng
              </button>
              
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(order._id!, e.target.value as 'pending' | 'completed' | 'cancelled')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              >
                <option value="pending">Đang chờ</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Hủy</option>
              </select>
              
              <select
                value={order.paymentStatus}
                onChange={(e) => handlePaymentStatusChange(order._id!, e.target.value as 'pending' | 'paid' | 'refunded')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              >
                <option value="pending">Chờ thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Hoàn tiền</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderList;