import React, { useState, useEffect } from 'react';
import { Input, Select, Button, Modal } from '../CommonComponents';
import { toast } from 'react-toastify';
import axios from 'axios';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
  subtype: string;
  price: number;
}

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
  voucherId?: string;
}

interface OrderEditModalProps {
  order: Order | null;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const OrderEditModal: React.FC<OrderEditModalProps> = ({ order, menuItems, onClose, onSave }) => {
  const [formData, setFormData] = useState<Order>({
    tableNumber: null,
    customerName: '',
    orderTime: '',
    items: [],
    totalAmount: 0,
    status: 'pending',
    paymentStatus: 'pending',
    voucherId: undefined,
  });

  useEffect(() => {
    if (order) {
      setFormData({
        ...order,
        tableNumber: order.tableNumber ?? null,
        items: order.items.map((item) => ({ ...item })),
      });
    }
  }, [order]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'tableNumber' ? (value ? parseInt(value) : null) : value,
    }));
  };

  const handleItemChange = (index: number, field: 'item' | 'quantity', value: string | number) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData((prev) => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { item: menuItems[0]?._id || '', quantity: 1 }],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const calculateTotalAmount = () => {
    const total = formData.items.reduce((sum, item) => {
      const menuItem = menuItems.find((m) => m._id === item.item);
      return sum + (menuItem ? menuItem.price * item.quantity : 0);
    }, 0);
    setFormData((prev) => ({ ...prev, totalAmount: total }));
  };

  useEffect(() => {
    calculateTotalAmount();
  }, [formData.items]);

  const handleSubmit = async () => {
    if (!formData.customerName || !formData.items.length || !formData.totalAmount) {
      toast.error('Vui lòng điền các trường bắt buộc: Tên khách hàng, Món, Tổng tiền');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.put(`/api/admin/order/orders/${order?._id}`, formData, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Cập nhật đơn hàng thành công');
      onSave();
      onClose();
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Lỗi khi cập nhật đơn hàng');
    }
  };

  return (
    <Modal isOpen={!!order} onClose={onClose} title="Chỉnh sửa đơn hàng">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Bàn số (không bắt buộc)</label>
          <Input
            type="number"
            name="tableNumber"
            value={formData.tableNumber ?? ''}
            onChange={handleChange}
            placeholder="Nhập số bàn (nếu có)"
            className="mt-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên khách hàng</label>
          <Input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            required
            className="mt-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Món</label>
          {formData.items.map((item, index) => (
            <div key={index} className="flex gap-2 mt-1">
              <Select
                value={item.item}
                onChange={(e) => handleItemChange(index, 'item', e.target.value)}
                className="w-full"
              >
                {menuItems.map((menuItem) => (
                  <option key={menuItem._id} value={menuItem._id}>
                    {menuItem.name}
                  </option>
                ))}
              </Select>
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                min="1"
                className="w-20"
              />
              <Button variant="danger" onClick={() => removeItem(index)}>
                Xóa
              </Button>
            </div>
          ))}
          <Button onClick={addItem} className="mt-2">
            Thêm món
          </Button>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tổng tiền</label>
          <Input
            type="number"
            name="totalAmount"
            value={formData.totalAmount}
            onChange={handleChange}
            required
            className="mt-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Trạng thái thanh toán</label>
          <Select
            name="paymentStatus"
            value={formData.paymentStatus}
            onChange={handleChange}
            className="mt-1"
          >
            <option value="pending">Đang chờ</option>
            <option value="paid">Đã thanh toán</option>
            <option value="refunded">Đã hoàn tiền</option>
          </Select>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button onClick={handleSubmit}>Lưu</Button>
        </div>
      </div>
    </Modal>
  );
};

export default OrderEditModal;