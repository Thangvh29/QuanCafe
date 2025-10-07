import React, { useEffect, useState } from 'react';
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
  const token = localStorage.getItem('token');
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order });
      setOrderItems([...order.items]);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  // Xử lý phím ESC
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    if (order && editedOrder) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [loading, order, editedOrder, onClose]);

  // Không render modal nếu không có order
  if (!order || !editedOrder) return null;

  const updateOrderField = (field: keyof Order, value: any) =>
    setEditedOrder({ ...editedOrder, [field]: value });

  const updateItemField = (index: number, field: 'item' | 'quantity', value: any) => {
    const newItems = [...orderItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setOrderItems(newItems);
  };

  const handleSave = async () => {
    if (!editedOrder?._id || !token) {
      toast.error('Thiếu thông tin đơn hàng');
      return;
    }

    if (
      !editedOrder.customerName.trim() ||
      !orderItems.length ||
      orderItems.some((i) => !i.item || i.quantity < 1) ||
      editedOrder.totalAmount <= 0
    ) {
      toast.error('Vui lòng điền đủ thông tin hợp lệ');
      return;
    }

    setLoading(true);
    try {
      await axios.put(`/api/admin/order/orders/${editedOrder._id}`, {
        ...editedOrder,
        items: orderItems,
        tableNumber: orderType === 'delivery' ? null : editedOrder.tableNumber,
      }, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      
      toast.success('Đơn hàng đã được cập nhật');
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!loading) {
      onClose();
    }
  };

  // Xử lý click bên ngoài modal
  const handleBackdropClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
      onClick={handleBackdropClick}
    >
      <div 
        className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()} // Ngăn event bubbling
      >
        {/* Header với nút đóng */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Chỉnh sửa đơn hàng</h2>
          <button 
            onClick={handleClose} 
            disabled={loading}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Đóng"
            type="button"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          {/* Loại đơn */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Loại đơn hàng
            </label>
            <Select
              value={orderType}
              disabled={loading}
              onChange={(e) => {
                const type = e.target.value as 'in-store' | 'delivery';
                setOrderType(type);
                if (type === 'delivery') updateOrderField('tableNumber', null);
              }}
            >
              <option value="in-store">Tại quán</option>
              <option value="delivery">Giao hàng</option>
            </Select>
          </div>

          {/* Thông tin khách */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tên khách hàng
              </label>
              <Input
                value={editedOrder.customerName}
                disabled={loading}
                onChange={(e) => updateOrderField('customerName', e.target.value)}
                placeholder="Nhập tên khách hàng"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Số bàn
              </label>
              <Input
                type="number"
                disabled={orderType === 'delivery' || loading}
                value={editedOrder.tableNumber ?? ''}
                onChange={(e) => updateOrderField('tableNumber', Number(e.target.value))}
                placeholder={orderType === 'delivery' ? 'Giao hàng' : 'Nhập số bàn'}
              />
            </div>
          </div>

          {/* Danh sách món */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Món đặt
            </label>
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium text-gray-700">Món</th>
                      <th className="px-4 py-3 text-left font-medium text-gray-700 w-24">Số lượng</th>
                      <th className="px-4 py-3 text-center font-medium text-gray-700 w-16">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {orderItems.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <Select
                            value={item.item}
                            disabled={loading}
                            onChange={(e) => updateItemField(idx, 'item', e.target.value)}
                          >
                            <option value="">Chọn món</option>
                            {menuItems.map((m) => (
                              <option key={m._id} value={m._id}>{m.name}</option>
                            ))}
                          </Select>
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            type="number"
                            min={1}
                            value={item.quantity}
                            disabled={loading}
                            onChange={(e) => updateItemField(idx, 'quantity', Number(e.target.value))}
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => setOrderItems(orderItems.filter((_, i) => i !== idx))}
                            className="w-8 h-8 rounded-full bg-red-100 hover:bg-red-200 text-red-600 hover:text-red-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 bg-gray-50 border-t">
                <Button 
                  variant="secondary"
                  disabled={loading}
                  onClick={() => setOrderItems([...orderItems, { item: '', quantity: 1 }])}
                  className="w-full"
                >
                  + Thêm món
                </Button>
              </div>
            </div>
          </div>

          {/* Trạng thái */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái đơn
              </label>
              <Select
                value={editedOrder.status}
                disabled={loading}
                onChange={(e) => updateOrderField('status', e.target.value)}
              >
                <option value="pending">Đang chờ</option>
                <option value="completed">Hoàn thành</option>
                <option value="cancelled">Hủy</option>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Trạng thái thanh toán
              </label>
              <Select
                value={editedOrder.paymentStatus}
                disabled={loading}
                onChange={(e) => updateOrderField('paymentStatus', e.target.value)}
              >
                <option value="pending">Chờ thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Hoàn tiền</option>
              </Select>
            </div>
          </div>

          {/* Tổng tiền */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tổng tiền (VNĐ)
            </label>
            <Input
              type="number"
              min={0}
              value={editedOrder.totalAmount}
              disabled={loading}
              onChange={(e) => updateOrderField('totalAmount', Number(e.target.value))}
              placeholder="Nhập tổng tiền"
            />
          </div>
        </div>

        {/* Nút hành động */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
          <Button 
            variant="secondary" 
            onClick={(e) => handleClose(e)} 
            disabled={loading}
            className="min-w-20"
            type="button"
          >
            Hủy
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="min-w-20"
            type="button"
          >
            {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderEditModal;