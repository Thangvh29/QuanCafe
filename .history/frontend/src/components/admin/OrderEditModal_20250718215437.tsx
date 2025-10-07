import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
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

interface Props {
  order: Order;
  menuItems: MenuItem[];
  onClose: () => void;
  onSave: () => void;
}

const OrderEditModal: React.FC<Props> = ({ order, menuItems, onClose, onSave }) => {
  const [editedOrder, setEditedOrder] = useState<Order>({ ...order });
  const [orderItems, setOrderItems] = useState<OrderItem[]>([...order.items]);
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>(
    order.tableNumber ? 'in-store' : 'delivery'
  );

  const modalRef = useRef<HTMLDivElement>(null);
  const token = localStorage.getItem('token');

  // 🔁 Xử lý click ra ngoài để đóng modal
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleSave = async () => {
    if (!editedOrder._id) return toast.error('Không tìm thấy ID đơn hàng');
    if (!token) return toast.error('Không có token, vui lòng đăng nhập');

    if (!editedOrder.customerName || !orderItems.length || !editedOrder.totalAmount) {
      return toast.error('Vui lòng điền đủ thông tin');
    }

    if (orderItems.some((item) => !item.item)) {
      return toast.error('Vui lòng chọn món cho tất cả các mục');
    }

    try {
      const updated = {
        ...editedOrder,
        items: orderItems,
        tableNumber: orderType === 'delivery' ? null : editedOrder.tableNumber,
        voucherId: editedOrder.voucherId || null,
        paymentStatus: editedOrder.paymentStatus || 'pending',
      };

      await axios.put(`/api/admin/order/orders/${editedOrder._id}`, updated, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success('Đã cập nhật đơn hàng!');
      onSave();
      onClose();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Lỗi khi cập nhật';
      toast.error(msg);
      onClose();
    }
  };

  const handleItemChange = (index: number, field: 'item' | 'quantity', value: any) => {
    const newItems = [...orderItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setOrderItems(newItems);
  };

  const handleAddItem = () => {
    if (orderItems.some((i) => !i.item)) {
      toast.error('Vui lòng chọn món trước khi thêm');
      return;
    }
    setOrderItems([...orderItems, { item: '', quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div
        ref={modalRef}
        className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-500 hover:text-black text-2xl"
        >
          ×
        </button>

        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>

        <div className="space-y-4">
          {/* Loại đơn hàng */}
          <div>
            <label>Loại đơn hàng</label>
            <Select
              value={orderType}
              onChange={(e) => {
                const val = e.target.value as 'in-store' | 'delivery';
                setOrderType(val);
                if (val === 'delivery') {
                  setEditedOrder({ ...editedOrder, tableNumber: null });
                }
              }}
            >
              <option value="in-store">Tại quán</option>
              <option value="delivery">Giao hàng</option>
            </Select>
          </div>

          {/* Thông tin đơn hàng */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label>Tên khách hàng</label>
              <Input
                value={editedOrder.customerName}
                onChange={(e) =>
                  setEditedOrder({ ...editedOrder, customerName: e.target.value })
                }
              />
            </div>
            <div>
              <label>Số bàn (nếu tại quán)</label>
              <Input
                type="number"
                disabled={orderType === 'delivery'}
                value={editedOrder.tableNumber ?? ''}
                onChange={(e) =>
                  setEditedOrder({
                    ...editedOrder,
                    tableNumber: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
          </div>

          {/* Danh sách món */}
          <div>
            <label>Món đặt</label>
            <table className="w-full text-sm border mt-2">
              <thead>
                <tr>
                  <th className="p-2">Món</th>
                  <th className="p-2">SL</th>
                  <th className="p-2">Xóa</th>
                </tr>
              </thead>
              <tbody>
                {orderItems.map((item, i) => (
                  <tr key={i}>
                    <td className="p-2">
                      <Select
                        value={item.item}
                        onChange={(e) => handleItemChange(i, 'item', e.target.value)}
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
                        value={item.quantity}
                        min={1}
                        onChange={(e) =>
                          handleItemChange(i, 'quantity', Number(e.target.value))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <Button variant="danger" onClick={() => handleRemoveItem(i)}>
                        X
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button onClick={handleAddItem} className="mt-2">
              + Thêm món
            </Button>
          </div>

          {/* Trạng thái đơn hàng */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label>Trạng thái đơn</label>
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
            <div>
              <label>Thanh toán</label>
              <Select
                value={editedOrder.paymentStatus}
                onChange={(e) =>
                  setEditedOrder({
                    ...editedOrder,
                    paymentStatus: e.target.value as Order['paymentStatus'],
                  })
                }
              >
                <option value="pending">Chờ</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Hoàn tiền</option>
              </Select>
            </div>
          </div>

          {/* Tổng tiền */}
          <div>
            <label>Tổng tiền</label>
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

          {/* Nút hành động */}
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="secondary" onClick={onClose}>
              Hủy
            </Button>
            <Button onClick={handleSave}>Lưu</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderEditModal;
