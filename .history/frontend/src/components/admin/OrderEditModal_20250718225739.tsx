import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Select, Button } from '../CommonComponents';
import { useModal } from './ModalContext';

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
  const { closeModal } = useModal();

  useEffect(() => {
    if (order) {
      console.log('Initializing modal with order:', order);
      setEditedOrder({ ...order });
      setOrderItems([...order.items]);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  if (!order || !editedOrder) {
    console.log('Order or editedOrder is null, closing modal');
    closeModal();
    return null;
  }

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
    console.log('Saving order, loading:', true);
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
      closeModal();
    } catch (err: any) {
      console.error('Error in handleSave:', err);
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
    } finally {
      console.log('Resetting loading state');
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      console.log('Closing modal from OrderEditModal');
      closeModal();
    } else {
      console.log('Cannot close modal, loading:', loading);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1000] px-4"
      onClick={(e) => {
        console.log('Clicked on modal background - target:', e.target, 'currentTarget:', e.currentTarget);
        if (e.target === e.currentTarget && !loading) {
          closeModal();
        }
      }}
    >
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative">
        <button
          onClick={handleClose}
          disabled={loading}
          className="absolute top-2 right-3 text-2xl text-gray-500 hover:text-black disabled:opacity-50"
        >
          ×
        </button>
        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>

        {/* Loại đơn */}
        <div>
          <label>Loại đơn hàng</label>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label>Tên khách hàng</label>
            <Input
              value={editedOrder.customerName}
              disabled={loading}
              onChange={(e) => updateOrderField('customerName', e.target.value)}
            />
          </div>
          <div>
            <label>Số bàn</label>
            <Input
              type="number"
              disabled={orderType === 'delivery' || loading}
              value={editedOrder.tableNumber ?? ''}
              onChange={(e) => updateOrderField('tableNumber', Number(e.target.value))}
            />
          </div>
        </div>

        {/* Danh sách món */}
        <div className="mt-4">
          <label>Món đặt</label>
          <table className="w-full text-sm mt-2">
            <thead>
              <tr>
                <th className="p-2 text-left">Món</th>
                <th className="p-2 text-left">SL</th>
                <th className="p-2 text-left">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {orderItems.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-2">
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
                  <td className="p-2">
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity}
                      disabled={loading}
                      onChange={(e) => updateItemField(idx, 'quantity', Number(e.target.value))}
                    />
                  </td>
                  <td className="p-2">
                    <Button
                      variant="danger"
                      disabled={loading}
                      onClick={() => setOrderItems(orderItems.filter((_, i) => i !== idx))}
                    >
                      X
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button
            className="mt-2"
            disabled={loading}
            onClick={() => setOrderItems([...orderItems, { item: '', quantity: 1 }])}
          >
            + Thêm món
          </Button>
        </div>

        {/* Trạng thái */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div>
            <label>Trạng thái đơn</label>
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
            <label>Trạng thái thanh toán</label>
            <Select
              value={editedOrder.paymentStatus}
              disabled={loading}
              onChange={(e) => updateOrderField('paymentStatus', e.target.value)}
            >
              <option value="pending">Chờ</option>
              <option value="paid">Đã thanh toán</option>
              <option value="refunded">Hoàn tiền</option>
            </Select>
          </div>
        </div>

        {/* Tổng tiền */}
        <div className="mt-4">
          <label>Tổng tiền</label>
          <Input
            type="number"
            value={editedOrder.totalAmount}
            disabled={loading}
            onChange={(e) => updateOrderField('totalAmount', Number(e.target.value))}
          />
        </div>

        {/* Nút hành động */}
        <div className="flex justify-end gap-2 mt-6">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={loading}
          >
            Hủy
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderEditModal;