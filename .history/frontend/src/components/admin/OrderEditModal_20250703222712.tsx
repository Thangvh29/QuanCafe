import React from 'react';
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
}

interface OrderEditModalProps {
  order: Order | null;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const OrderEditModal: React.FC<OrderEditModalProps> = ({ order, menuItems, onClose, onSave }) => {
  const [editedOrder, setEditedOrder] = React.useState<Order | null>(order);
  const token = localStorage.getItem('token');

  React.useEffect(() => {
    setEditedOrder(order);
  }, [order]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedOrder?._id) return;
    try {
      await axios.put(`/api/admin/personnel/orders/${editedOrder._id}`, editedOrder, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      onSave();
      onClose();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  if (!editedOrder) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-xl">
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
            <label className="block text-sm font-medium text-gray-700">Món</label>
            <textarea
              value={editedOrder.items.map(i => `${menuItems.find(m => m._id === i.item)?.name || ''} (x${i.quantity})`).join(', ')}
              onChange={(e) => {
                const newItems = e.target.value.split(',').map((item) => {
                  const [name, qty] = item.trim().split(' (x');
                  const quantity = Number(qty?.replace(')', ''));
                  const menuItem = menuItems.find(m => m.name === name);
                  return { item: menuItem?._id || '', quantity: isNaN(quantity) ? 1 : quantity };
                });
                setEditedOrder({ ...editedOrder, items: newItems as OrderItem[] });
              }}
              className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none text-sm"
              rows={3}
            />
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