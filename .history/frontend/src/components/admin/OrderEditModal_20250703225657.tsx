import React, { useState, useEffect } from 'react';
import axios from 'axios';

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

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
  subtype: string;
}

interface OrderEditModalProps {
  order: Order | null;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const OrderEditModal: React.FC<OrderEditModalProps> = ({ order, menuItems, onClose, onSave }) => {
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (order) {
      setEditedOrder(order);
      setOrderItems(order.items || []);
    }
  }, [order]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedOrder?._id) return;
    
    try {
      const updatedOrder = {
        ...editedOrder,
        items: orderItems,
      };
      
      await axios.put(`/api/admin/order/orders/${editedOrder._id}`, updatedOrder, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      onSave();
      onClose();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleAddItem = () => {
    setOrderItems([...orderItems, { item: '', quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: 'item' | 'quantity', value: string | number) => {
    const newItems = [...orderItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setOrderItems(newItems);
  };

  if (!editedOrder) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Chỉnh sửa đơn hàng</h2>
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700">Bàn số</label>
            <input
              type="number"
              value={editedOrder.tableNumber}
              onChange={(e) => setEditedOrder({ ...editedOrder, tableNumber: Number(e.target.value) })}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Tên khách hàng</label>
            <input
              type="text"
              value={editedOrder.customerName}
              onChange={(e) => setEditedOrder({ ...editedOrder, customerName: e.target.value })}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Món đặt</label>
            {orderItems.map((item, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <select
                  value={item.item}
                  onChange={(e) => handleItemChange(index, 'item', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                >
                  <option value="">Chọn món</option>
                  {menuItems.map((menuItem) => (
                    <option key={menuItem._id} value={menuItem._id}>
                      {menuItem.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  min="1"
                  required
                />
                <button
                  type="button"
                  onClick={() => handleRemoveItem(index)}
                  className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                >
                  Xóa
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddItem}
              className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
            >
              + Thêm món
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
            <select
              value={editedOrder.status}
              onChange={(e) => setEditedOrder({ ...editedOrder, status: e.target.value as 'pending' | 'completed' | 'cancelled' })}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="pending">Đang chờ</option>
              <option value="completed">Hoàn thành</option>
              <option value="cancelled">Hủy</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Trạng thái thanh toán</label>
            <select
              value={editedOrder.paymentStatus}
              onChange={(e) => setEditedOrder({ ...editedOrder, paymentStatus: e.target.value as 'pending' | 'paid' | 'refunded' })}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="pending">Chờ thanh toán</option>
              <option value="paid">Đã thanh toán</option>
              <option value="refunded">Đã hoàn tiền</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tổng tiền</label>
            <input
              type="number"
              value={editedOrder.totalAmount}
              onChange={(e) => setEditedOrder({ ...editedOrder, totalAmount: Number(e.target.value) })}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none"
              required
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition"
            >
              Lưu thay đổi
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-md transition"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderEditModal;