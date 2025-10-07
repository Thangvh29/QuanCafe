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
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order, tableNumber: order.tableNumber ?? null });
      setOrderItems([...order.items]);
      setOrderType(order.tableNumber ? 'in-store' : 'delivery');
    }
  }, [order]);

  const handleSave = async () => {
    if (!editedOrder?._id || !token) {
      toast.error('Thiếu thông tin đơn hàng');
      console.log('Closing modal due to missing _id or token');
      onClose();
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
      await axios.put(
        `/api/admin/order/orders/${editedOrder._id}`,
        {
          ...editedOrder,
          items: orderItems,
          tableNumber: orderType === 'delivery' ? null : editedOrder.tableNumber,
        },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true, timeout: 5000 }
      );
      toast.success('Đơn hàng đã được cập nhật');
      console.log('Calling onSave and onClose after successful save');
      onSave();
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật đơn hàng');
      console.log('Closing modal due to error:', err.message);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (orderItems.some((i) => !i.item)) {
      toast.error('Chọn món cho các mục hiện tại trước');
      return;
    }
    setOrderItems([...orderItems, { item: '', quantity: 1 }]);
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          console.log('Overlay clicked, closing modal');
          onClose();
        }
      }}
    >
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6">
        <button
          className="absolute top-2 right-3 text-gray-500 hover:text-black text-2xl"
          onClick={() => {
            console.log('Close button clicked');
            onClose();
          }}
          disabled={loading}
        >
          ×
        </button>
        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Loại đơn hàng</label>
            <Select
              value={orderType}
              onChange={(e) => {
                const type = e.target.value as 'in-store' | 'delivery';
                setOrderType(type);
                if (type === 'delivery') setEditedOrder({ ...editedOrder, tableNumber: null });
              }}
              disabled={loading}
            >
              <option value="in-store">Tại quán</option>
              <option value="delivery">Giao hàng</option>
            </Select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Tên khách hàng</label>
              <Input
                value={editedOrder.customerName}
                onChange={(e) => setEditedOrder({ ...editedOrder, customerName: e.target.value })}
                disabled={loading}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Số bàn</label>
              <Input
                type="number"
                disabled={orderType === 'delivery' || loading}
                value={editedOrder.tableNumber ?? ''}
                onChange={(e) =>
                  setEditedOrder({ ...editedOrder, tableNumber: e.target.value ? Number(e.target.value) : null })
                }
                placeholder={orderType === 'delivery' ? 'Giao hàng' : 'Nhập số bàn'}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Món đặt</label>
            <table className="w-full text-sm border mt-2">
              <thead>
                <tr>
                  <th className="p-2 text-left">Món</th>
                  <th className="p-2 text-left">Số lượng</th>
                  <th className="p-2 text-left">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {orderItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-2">
                      <Select
                        value={item.item}
                        onChange={(e) => {
                          const newItems = [...orderItems];
                          newItems[idx] = { ...newItems[idx], item: e.target.value };
                          setOrderItems(newItems);
                        }}
                        disabled={loading}
                        required
                      >
                        <option value="">Chọn món</option>
                        {menuItems.map((m) => (
                          <option key={m._id} value={m._id}>
                            {m.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => {
                          const newItems = [...orderItems];
                          newItems[idx] = { ...newItems[idx], quantity: Number(e.target.value) };
                          setOrderItems(newItems);
                        }}
                        disabled={loading}
                        required
                      />
                    </td>
                    <td className="p-2">
                      <Button
                        variant="danger"
                        onClick={() => setOrderItems(orderItems.filter((_, i) => i !== idx))}
                        disabled={loading}
                      >
                        Xóa
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button onClick={handleAddItem} className="mt-2" disabled={loading}>
              + Thêm món
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Trạng thái</label>
              <Select
                value={editedOrder.status}
                onChange={(e) => setEditedOrder({ ...editedOrder, status: e.target.value as Order['status'] })}
                disabled={loading}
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
                onChange={(e) => setEditedOrder({ ...editedOrder, paymentStatus: e.target.value as Order['paymentStatus'] })}
                disabled={loading}
              >
                <option value="pending">Chờ</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Hoàn tiền</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Tổng tiền</label>
            <Input
              type="number"
              value={editedOrder.totalAmount}
              onChange={(e) => setEditedOrder({ ...editedOrder, totalAmount: Number(e.target.value) })}
              disabled={loading}
              required
            />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="secondary"
              onClick={() => {
                console.log('Cancel button clicked');
                onClose();
              }}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderEditModal;