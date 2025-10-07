import React, { useEffect, useState } from 'react';
import { Input, Select, Button } from '../CommonComponents';
import { toast } from 'react-toastify';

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

interface Props {
  order: Order | null;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const SimpleOrderEditModal: React.FC<Props> = ({ order, menuItems, onClose, onSave }) => {
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (order) {
      setEditedOrder({ ...order });
    }
  }, [order]);

  if (!order || !editedOrder) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-xl relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-black text-xl"
        >
          ×
        </button>
        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm">Tên khách hàng</label>
            <Input
              type="text"
              value={editedOrder.customerName}
              onChange={(e) =>
                setEditedOrder({ ...editedOrder, customerName: e.target.value })
              }
            />
          </div>
          <div>
            <label className="text-sm">Tổng tiền</label>
            <Input
              type="number"
              value={editedOrder.totalAmount}
              onChange={(e) =>
                setEditedOrder({
                  ...editedOrder,
                  totalAmount: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="text-sm">Trạng thái</label>
            <Select
              value={editedOrder.status}
              onChange={(e) =>
                setEditedOrder({
                  ...editedOrder,
                  status: e.target.value as Order['status'],
                })
              }
            >
              <option value="pending">Đang chờ</option>
              <option value="completed">Hoàn thành</option>
              <option value="cancelled">Hủy</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button onClick={onClose} variant="secondary">Hủy</Button>
            <Button
              onClick={() => {
                // Bạn có thể gọi API ở đây
                toast.success('Đã lưu đơn hàng (giả lập)');
                onSave();
                onClose();
              }}
            >
              Lưu
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleOrderEditModal;
