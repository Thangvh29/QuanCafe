import React from 'react';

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
  orders: Order[] | undefined;
  menuItems: MenuItem[];
  onOrderUpdate: () => void;
  onEditOrder: (order: Order) => void;
}

const OrderList: React.FC<OrderListProps> = ({ orders, menuItems, onOrderUpdate, onEditOrder }) => {
  const handleEdit = (order: Order) => onEditOrder(order);

  const handleStatusChange = async (orderId: string, newStatus: 'pending' | 'completed' | 'cancelled') => {
    try {
      await fetch(`/api/admin/order/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      onOrderUpdate();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getItemNames = (items: OrderItem[]) =>
    items.map(i => `${menuItems.find(m => m._id === i.item)?.name || 'Unknown'} (x${i.quantity})`).join(', ');

  return (
    <div className="bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Danh sách đơn hàng</h2>
      <div className="space-y-5">
        {orders && orders.length > 0 ? (
          orders.map((order) => (
            <div
              key={order._id}
              className="border border-gray-200 rounded-lg p-4 shadow-sm bg-gray-50 hover:shadow-md transition"
            >
              <p className="text-sm font-medium text-gray-700">Bàn số: <span className="font-semibold text-gray-900">{order.tableNumber}</span></p>
              <p className="text-sm text-gray-600">Khách hàng: {order.customerName}</p>
              <p className="text-sm text-gray-600">Thời gian: {new Date(order.orderTime).toLocaleString()}</p>
              <p className="text-sm text-gray-600">Món: {getItemNames(order.items)}</p>
              <p className="text-sm text-gray-600">Tổng tiền: <span className="text-red-600 font-semibold">{order.totalAmount.toLocaleString()} VNĐ</span></p>
              <p className="text-sm text-gray-600">Trạng thái: <span className="capitalize font-medium">{order.status}</span></p>
              <p className="text-sm text-gray-600 mb-3">Thanh toán: <span className="capitalize font-medium">{order.paymentStatus}</span></p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleEdit(order)}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Sửa
                </button>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order._id!, e.target.value as 'pending' | 'completed' | 'cancelled')}
                  className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-amber-500 focus:ring-2"
                >
                  <option value="pending">Đang chờ</option>
                  <option value="completed">Hoàn thành</option>
                  <option value="cancelled">Hủy</option>
                </select>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">Không có đơn hàng để hiển thị.</p>
        )}
      </div>
    </div>
  );
};

export default OrderList;