import React, { useState, useEffect } from 'react';
import axios from 'axios';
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
  type: 'beverage' | 'topping' | 'food';
  description: string;
  image: string;
  subtype: string;
}

interface Props {
  order: Order | null;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const OrderEditModal: React.FC<Props> = ({ order, menuItems, onClose, onSave }) => {
  const [formData, setFormData] = useState<Order>({
    _id: '',
    tableNumber: null,
    customerName: '',
    orderTime: '',
    items: [],
    totalAmount: 0,
    status: 'pending',
    paymentStatus: 'pending',
    voucherId: null,
  });
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const [isLoading, setIsLoading] = useState(false);
  const token = localStorage.getItem('token');

  // Khởi tạo dữ liệu từ prop order
  useEffect(() => {
    if (order) {
      setFormData({
        ...order,
        tableNumber: order.tableNumber ?? null,
        items: order.items.length ? order.items : [{ item: '', quantity: 1 }],
      });
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  // Xử lý thêm món
  const handleAddItem = () => {
    if (formData.items.some((item) => !item.item)) {
      toast.error('Vui lòng chọn món cho các mục hiện tại');
      return;
    }
    setFormData({
      ...formData,
      items: [...formData.items, { item: '', quantity: 1 }],
    });
  };

  // Xử lý xóa món
  const handleRemoveItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  // Xử lý thay đổi trường form
  const handleChange = (
    field: keyof Order | { itemIndex: number; itemField: 'item' | 'quantity' },
    value: any
  ) => {
    if (typeof field === 'object') {
      const { itemIndex, itemField } = field;
      const newItems = [...formData.items];
      newItems[itemIndex] = { ...newItems[itemIndex], [itemField]: value };
      setFormData({ ...formData, items: newItems });
    } else {
      setFormData({ ...formData, [field]: value });
    }
  };

  // Xử lý lưu đơn hàng
  const handleSave = async () => {
    if (!formData._id || !token) {
      toast.error('Thiếu thông tin đơn hàng');
      console.log('Closing modal: missing _id or token');
      onClose();
      return;
    }
    if (
      !formData.customerName.trim() ||
      !formData.items.length ||
      formData.items.some((item) => !item.item || item.quantity < 1) ||
      formData.totalAmount <= 0
    ) {
      toast.error('Vui lòng điền đầy đủ thông tin hợp lệ');
      return;
    }

    setIsLoading(true);
    try {
      await axios.put(
        `/api/admin/order/orders/${formData._id}`,
        {
          ...formData,
          tableNumber: orderType === 'delivery' ? null : formData.tableNumber,
        },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true, timeout: 5000 }
      );
      toast.success('Đơn hàng đã được cập nhật');
      console.log('Save successful, calling onSave and onClose');
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
      console.log('Save failed, closing modal:', err.message);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  // Nếu không có order, không render gì
  if (!formData._id) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          console.log('Overlay clicked, closing modal');
          onClose();
        }
      }}
    >
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl"
          onClick={() => {
            console.log('Close button clicked');
            onClose();
          }}
          disabled={isLoading}
        >
          ×
        </button>
        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>
        <div className="space-y-6">
          {/* Loại đơn hàng */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Loại đơn hàng</label>
            <Select
              value={orderType}
              onChange={(e) => {
                const type = e.target.value as 'in-store' | 'delivery';
                setOrderType(type);
                if (type === 'delivery') handleChange('tableNumber', null);
              }}
              disabled={isLoading}
              className="w-full"
            >
              <option value="in-store">Tại quán</option>
              <option value="delivery">Giao hàng</option>
            </Select>
          </div>

          {/* Thông tin khách hàng */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên khách hàng</label>
              <Input
                value={formData.customerName}
                onChange={(e) => handleChange('customerName', e.target.value)}
                disabled={isLoading}
                required
                placeholder="Nhập tên khách hàng"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số bàn</label>
              <Input
                type="number"
                value={formData.tableNumber ?? ''}
                onChange={(e) => handleChange('tableNumber', e.target.value ? Number(e.target.value) : null)}
                disabled={orderType === 'delivery' || isLoading}
                placeholder={orderType === 'delivery' ? 'Giao hàng' : 'Nhập số bàn'}
                className="w-full"
              />
            </div>
          </div>

          {/* Danh sách món */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Món đặt</label>
            <div className="overflow-x-auto border rounded-lg">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="p-3 text-left">Món</th>
                    <th className="p-3 text-left">Số lượng</th>
                    <th className="p-3 text-left">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="p-3">
                        <Select
                          value={item.item}
                          onChange={(e) => handleChange({ itemIndex: index, itemField: 'item' }, e.target.value)}
                          disabled={isLoading}
                          required
                          className="w-full"
                        >
                          <option value="">Chọn món</option>
                          {menuItems.map((menuItem) => (
                            <option key={menuItem._id} value={menuItem._id}>
                              {menuItem.name}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="p-3">
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleChange({ itemIndex: index, itemField: 'quantity' }, Number(e.target.value))
                          }
                          disabled={isLoading}
                          required
                          className="w-full"
                        />
                      </td>
                      <td className="p-3">
                        <Button
                          variant="danger"
                          onClick={() => handleRemoveItem(index)}
                          disabled={isLoading}
                          className="px-3 py-1"
                        >
                          Xóa
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button
              onClick={handleAddItem}
              disabled={isLoading}
              className="mt-3 w-full sm:w-auto"
            >
              + Thêm món
            </Button>
          </div>

          {/* Trạng thái */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái đơn</label>
              <Select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value as Order['status'])}
                disabled={isLoading}
                className="w-full"
              >
                <option value="pending">Đang chờ</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Hủy</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái thanh toán</label>
              <Select
                value={formData.paymentStatus}
                onChange={(e) => handleChange('paymentStatus', e.target.value as Order['paymentStatus'])}
                disabled={isLoading}
                className="w-full"
              >
                <option value="pending">Chờ</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Hoàn tiền</option>
              </Select>
            </div>
          </div>

          {/* Tổng tiền */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tổng tiền</label>
            <Input
              type="number"
              value={formData.totalAmount}
              onChange={(e) => handleChange('totalAmount', Number(e.target.value))}
              disabled={isLoading}
              required
              placeholder="Nhập tổng tiền"
              className="w-full"
            />
          </div>

          {/* Nút hành động */}
          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              onClick={() => {
                console.log('Cancel button clicked');
                onClose();
              }}
              disabled={isLoading}
              className="px-4 py-2"
            >
              Hủy
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="px-4 py-2"
            >
              {isLoading ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderEditModal;