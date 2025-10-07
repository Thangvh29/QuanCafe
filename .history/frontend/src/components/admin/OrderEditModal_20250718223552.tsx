import React, { useEffect, useRef, useState } from 'react';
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
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order });
      setOrderItems([...order.items]);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  useEffect(() => {
    document.body.classList.add('modal-open');

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => {
      document.body.classList.remove('modal-open');
      document.removeEventListener('keydown', handleEsc);
    };
  }, [loading, onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node) && !loading) {
      onClose();
    }
  };

  const updateOrderField = (field: keyof Order, value: any) =>
    setEditedOrder({ ...editedOrder!, [field]: value });

  const updateItemField = (index: number, field: 'item' | 'quantity', value: any) => {
    const updated = [...orderItems];
    updated[index] = { ...updated[index], [field]: value };
    setOrderItems(updated);
  };

  const handleSave = async () => {
    if (!editedOrder?._id || !token) return toast.error('Thiếu thông tin đơn hàng');

    if (
      !editedOrder.customerName.trim() ||
      !orderItems.length ||
      orderItems.some((i) => !i.item || i.quantity < 1) ||
      editedOrder.totalAmount <= 0
    ) {
      return toast.error('Vui lòng điền đủ thông tin hợp lệ');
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

      toast.success('Cập nhật thành công');
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  if (!editedOrder) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
      onClick={handleOverlayClick}
    >
      <div
        className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative"
        ref={modalRef}
      >
        <button onClick={onClose} className="absolute top-2 right-3 text-2xl text-gray-500 hover:text-black" disabled={loading}>×</button>
        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>

        {/* Loại đơn */}
        <div className="mb-4">
          <label>Loại đơn hàng</label>
          <Select
            value={orderType}
            onChange={(e) => {
              const type = e.target.value as 'in-store' | 'delivery';
              setOrderType(type);
              if (type === 'delivery') updateOrderField('tableNumber', null);
            }}
            disabled={loading}
          >
            <option value="in-store">Tại quán</option>
            <option value="delivery">Giao hàng</option>
          </Select>
        </div>

        {/* Thông tin khách */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label>Tên khách hàng</label>
            <Input
              value={editedOrder.customerName}
              onChange={(e) => updateOrderField('customerName', e.target.value)}
              disabled={loading}
            />
          </div>
          <div>
            <label>Số bàn</label>
            <Input
              type="number"
              value={editedOrder.tableNumber ?? ''}
              onChange={(e) => updateOrderField('tableNumber', Number(e.target.value))}
              disabled={orderType === 'delivery' || loading}
            />
          </div>
        </div>

        {/* Món ăn */}
        <div className="mb-4">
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
                      onChange={(e) => updateItemField(idx, 'item', e.target.value)}
                      disabled={loading}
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
                      value={item.quantity}
                      onChange={(e) => updateItemField(idx, 'quantity', Number(e.target.value))}
                      disabled={loading}
                    />
                  </td>
                  <td className="p-2">
                    <Button variant="danger" onClick={() => setOrderItems(orderItems.filter((_, i) => i !== idx))} disabled={loading}>
                      X
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button className="mt-2" onClick={() => setOrderItems([...orderItems, { item: '', quantity: 1 }])} disabled={loading}>
            + Thêm món
          </Button>
        </div>

        {/* Trạng thái */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label>Trạng thái đơn</label>
            <Select
              value={editedOrder.status}
              onChange={(e) => updateOrderField('status', e.target.value)}
              disabled={loading}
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
              onChange={(e) => updateOrderField('paymentStatus', e.target.value)}
              disabled={loading}
            >
              <option value="pending">Chờ</option>
              <option value="paid">Đã thanh toán</option>
              <option value="refunded">Hoàn tiền</option>
            </Select>
          </div>
        </div>

        {/* Tổng tiền */}
        <div className="mb-6">
          <label>Tổng tiền</label>
          <Input
            type="number"
            value={editedOrder.totalAmount}
            onChange={(e) => updateOrderField('totalAmount', Number(e.target.value))}
            disabled={loading}
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Hủy
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderEditModal;
