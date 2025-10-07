import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface ShippingActionsProps {
  shippingId: string;
  status: string;
  onAction: () => void;
}

const ShippingActions: React.FC<ShippingActionsProps> = ({ shippingId, status, onAction }) => {
  const handleAssign = async () => {
    try {
      console.log('handleAssign:', { shippingId, token: localStorage.getItem('token') });
      await axios.put(
        `/api/admin/ship/ship/${shippingId}`,
        { status: 'assigned' },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success('Duyệt đơn giao hàng thành công');
      onAction();
    } catch (error: any) {
      console.error('Error assigning shipping:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Lỗi khi duyệt đơn');
    }
  };

  const handleCancel = async () => {
    if (!confirm('Bạn có chắc muốn hủy đơn giao hàng này?')) return;
    try {
      console.log('handleCancel:', { shippingId, token: localStorage.getItem('token') });
      await axios.put(
        `/api/admin/ship/ship/${shippingId}`,
        { status: 'failed' },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success('Hủy đơn giao hàng thành công');
      onAction();
    } catch (error: any) {
      console.error('Error canceling shipping:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Lỗi khi hủy đơn');
    }
  };

  return (
    <div className="space-x-2">
      {status === 'accepted' && (
        <button
          onClick={handleAssign}
          className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
        >
          Duyệt
        </button>
      )}
      {status !== 'success' && status !== 'failed' && (
        <button
          onClick={handleCancel}
          className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
        >
          Hủy
        </button>
      )}
    </div>
  );
};

export default ShippingActions;