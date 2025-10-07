import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Input, Select, Button } from '../CommonComponents';

interface OrderItem {
  item: string;
  quantity: number;
}

interface Order {
  _id?: string;
  tableNumber: number | null;
  customerName: string;
  orderTime: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  voucherId?: string | null;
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
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (order) {
      setEditedOrder({
        ...order,
        tableNumber: order.tableNumber ?? null,
        voucherId: order.voucherId ?? null,
      });
      setOrderItems(order.items || []);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
      console.log('Modal opened with order:', order);
      toast.info('Modal chỉnh sửa đơn hàng được mở');
    }
  }, [order]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleSave called');
    if (!editedOrder?._id) {
      toast.error('Không tìm thấy ID đơn hàng');
      return;
    }

    if (!token) {
      toast.error('Không tìm thấy token. Vui lòng đăng nhập lại.');
      return;
    }

    if (!editedOrder.customerName || !orderItems.length || !editedOrder.totalAmount) {
      toast.error('Vui lòng điền các trường bắt buộc: Tên khách hàng, Món, Tổng tiền');
      return;
    }

    if (orderItems.some((item) => !item.item)) {
      toast.error('Vui lòng chọn món cho tất cả các mục');
      return;
    }

    try {
      const updatedOrder = {
        ...editedOrder,
        items: orderItems,
        tableNumber: orderType === 'delivery' ? null : editedOrder.tableNumber,
        paymentStatus: editedOrder.paymentStatus || 'pending',
        voucherId: editedOrder.voucherId || null,
      };
      console.log('Sending update request:', JSON.stringify(updatedOrder, null, 2));
      const response = await axios.put(`/api/admin/order/orders/${editedOrder._id}`, updatedOrder, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Update response:', response.data);
      toast.success('Cập nhật đơn hàng thành công!');
      onSave();
      console.log('Calling onClose after save');
      onClose();
    } catch (error: any) {
      console.error('Update error:', error);
      const errorMessage = error.response?.data?.message || 'Lỗi khi cập nhật đơn hàng. Vui lòng thử lại.';
      toast.error(errorMessage);
      // Đóng modal ngay cả khi API thất bại (tùy chọn)
      console.log('Calling onClose after error');
      onClose();
    }
  };

  const handleAddItem = () => {
    if (orderItems.some((item) => !item.item)) {
      toast.error('Vui lòng chọn món cho tất cả các mục trước khi thêm mới');
      return;
    }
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

  const onCloseHandler = () => {
    console.log('Nút Hủy hoặc X được nhấn');
    console.log('Calling onClose');
    onClose();
  };

  if (!editedOrder) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white p-4 md:p-6 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        <button
          type="button"
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 text-2xl font-bold"
          onClick={onCloseHandler}
          aria-label="Đóng modal"
        >
          ×
        </button>

        <h2 className="text-xl font-semibold mb-4 text-gray-800">Chỉnh sửa đơn hàng</h2>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Loại đơn hàng</label>
              <Select
                value={orderType}
                onChange={(e) => {
                  setOrderType(e.target.value as 'in-store' | 'delivery');
                  if (e.target.value === 'delivery') {
                    setEditedOrder({ ...editedOrder, tableNumber: null });
                  }
                }}
              >
                <option value="in-store">Tại quán</option>
                <option value="delivery">Giao hàng</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Bàn số (không bắt buộc)</label>
              <Input
                type="number"
                value={editedOrder.tableNumber ?? ''}
                onChange={(e) => setEditedOrder({
                  ...editedOrder,
                  tableNumber: e.target.value ? Number(e.target.value) : null,
                })}
                disabled={orderType === 'delivery'}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Tên khách hàng</label>
              <Input
                type="text"
                value={editedOrder.customerName}
                onChange={(e) => setEditedOrder({ ...editedOrder, customerName: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Món đặt</label>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] table-auto">
                <thead>
                  <tr>
                    <th className="text-left p-2">Món</th>
                    <th className="text-left p-2">Số lượng</th>
                    <th className="text-left p-2">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {orderItems.map((item, index) => (
                    <tr key={index}>
                      <td className="p-2">
                        <Select
                          value={item.item}
                          onChange={(e) => handleItemChange(index, 'item', e.target.value)}
                          required
                        >
                          <option value="">Chọn món</option>
                          {menuItems.map((menuItem) => (
                            <option key={menuItem._id} value={menuItem._id}>
                              {menuItem.name}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                          min="1"
                          required
                          className="w-20"
                        />
                      </td>
                      <td className="p-2">
                        <Button variant="danger" type="button" onClick={() => handleRemoveItem(index)}>
                          Xóa
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button type="button" onClick={handleAddItem} className="mt-2">
              + Thêm món
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
              <Select
                value={editedOrder.status}
                onChange={(e) => setEditedOrder({ ...editedOrder, status: e.target.value as 'pending' | 'completed' | 'cancelled' })}
              >
                <option value="pending">Đang chờ</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Hủy</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Trạng thái thanh toán</label>
              <Select
                value={editedOrder.paymentStatus}
                onChange={(e) => setEditedOrder({ ...editedOrder, paymentStatus: e.target.value as 'pending' | 'paid' | 'refunded' })}
              >
                <option value="pending">Chờ thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Đã hoàn tiền</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tổng tiền</label>
            <Input
              type="number"
              value={editedOrder.totalAmount}
              onChange={(e) => setEditedOrder({ ...editedOrder, totalAmount: Number(e.target.value) })}
              required
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-end">
            <Button type="submit">Lưu thay đổi</Button>
            <Button type="button" variant="secondary" onClick={onCloseHandler}>
              Hủy
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default OrderEditModal;