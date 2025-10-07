import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface ShippingActionsProps {
  shippingId: string;
  status: 'accepted' | 'assigned' | 'in_progress' | 'delivering' | 'success' | 'failed';
  onAction: () => void;
}

const ShippingActions: React.FC<ShippingActionsProps> = ({ shippingId, status, onAction }) => {
  const handleAssign = async () => {
    try {
      await axios.put(`/api/admin/ship/${shippingId}/assign`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã duyệt đơn giao hàng');
      onAction();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi duyệt đơn');
    }
  };

  const handleCancel = async () => {
    try {
      await axios.put(`/api/admin/ship/${shippingId}/cancel`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã hủy đơn giao hàng');
      onAction();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi hủy đơn');
    }
  };

  const handleStatusUpdate = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    if (!newStatus) return;
    try {
      await axios.put(`/api/admin/ship/${shippingId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Cập nhật trạng thái thành công');
      onAction();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    }
  };

  return (
    <div className="flex items-center gap-2">
      {status === 'accepted' && (
        <>
          <button
            onClick={handleAssign}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
          >
            Duyệt
          </button>
          <button
            onClick={handleCancel}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
          >
            Hủy
          </button>
        </>
      )}
      {['accepted', 'assigned', 'in_progress'].includes(status) && (
        <select
          onChange={handleStatusUpdate}
          className="px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
        >
          <option value="">Cập nhật trạng thái</option>
          <option value="in_progress">Đang làm</option>
          <option value="delivering">Đang giao</option>
          <option value="success">Thành công</option>
        </select>
      )}
    </div>
  );
};

export default ShippingActions;