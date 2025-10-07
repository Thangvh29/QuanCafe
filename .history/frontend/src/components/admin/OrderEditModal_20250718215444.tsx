// OrderEditModal.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Input, Select, Button } from '../CommonComponents';
import { toast } from 'react-toastify';
import axios from 'axios';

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

const OrderEditModal: React.FC<Props> = ({ order, menuItems, onClose, onSave }) => {
  const [editedOrder, setEditedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<'in-store' | 'delivery'>('in-store');
  const modalRef = useRef<HTMLDivElement>(null);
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
    }
  }, [order]);

  // Đóng khi click ra ngoài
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
    if (!editedOrder?._id) {
      toast.error('Không tìm thấy ID đơn hàng');
      return;
    }
    if (!token) {
      toast.error('Không có token, vui lòng đăng nhập lại.');
      return;
    }
    if (!editedOrder.customerName || !orderItems.length || !editedOrder.totalAmount) {
      toast.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    if (orderItems.some((item) => !item.item)) {
      toast.error('Vui lòng chọn đầy đủ món ăn');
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

      await axios.put(`/api/admin/order/orders/${editedOrder._id}`, updatedOrder, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success('Cập nhật đơn hàng thành công!');
      onSave();
      onClose();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Có lỗi xảy ra';
      toast.error(msg);
      onClose(); // đóng modal dù lỗi
    }
  };

  const handleAddItem = () => {
    if (orderItems.some((i) => !i.item)) {
      toast.error('Vui lòng chọn món trước khi thêm dòng mới');
      return;
    }
    setOrderItems([...orderItems, { item: '', quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: 'item' | 'quantity', value: string | number) => {
    const updatedItems = [...orderItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setOrderItems(updatedItems);
  };

  if (!editedOrder) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div
        className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6 relative"
        ref={modalRef}
      >
        <button
          className="absolute top-2 right-3 text-gray-500 hover:text-black text-2xl"
          onClick={onClose}
        >
          ×
        </button>
        <h2 className="text-xl font-semibold mb-4">Chỉnh sửa đơn hàng</h2>
        <div className="space-y-4">
          {/* Loại đơn */}
          <div>
            <label>Loại đơn hàng</label>
            <Select
              value={orderType}
              onChange={(e) => {
                const value = e.target.value as 'in-store' | 'delivery';
                setOrderType(value);
                if (value === 'delivery') {
                  setEditedOrder({ ...editedOrder, tableNumber: null });
                }
              }}
            >
              <option value="in-store">Tại quán</option>
              <option value="delivery">Giao hàng</option>
            </Select>
          </div>

          {/* Thông tin đơn */}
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
              <label>Số bàn</label>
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

          {/* Món đặt */}
          <div>
            <label>Món đặt</label>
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
                        onChange={(e) => handleItemChange(idx, 'item', e.target.value)}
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
                          handleItemChange(idx, 'quantity', Number(e.target.value))
                        }
                      />
                    </td>
                    <td className="p-2">
                      <Button variant="danger" onClick={() => handleRemoveItem(idx)}>
                        Xóa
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

          {/* Trạng thái */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label>Trạng thái</label>
              <Select
                value={editedOrder.status}
                onChange={(e) =>
                  setEditedOrder({ ...editedOrder, status: e.target.value as Order['status'] })
                }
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
                onChange={(e) =>
                  setEditedOrder({
                    ...editedOrder,
                    paymentStatus: e.target.value as Order['paymentStatus'],
                  })
                }
              >
                <option value="pending">Chờ thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="refunded">Đã hoàn tiền</option>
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
