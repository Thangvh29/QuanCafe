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
    console.log('handleAssign:', { shippingId, token: localStorage.getItem('token') });
    try {
      const url = `/api/admin/ship/ship/${shippingId}/assign`;
      console.log('Sending request to:', url);
      await axios.put(
        url,
        {},
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        }
      );
      toast.success('Đã duyệt đơn giao hàng');
      onAction();
    } catch (err: any) {
      console.error('handleAssign error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      toast.error(err.response?.data?.message || 'Lỗi khi duyệt đơn');
    }
  };

  const handleCancel = async () => {
    console.log('handleCancel:', { shippingId, token: localStorage.getItem('token') });
    try {
      const url = `/api/admin/ship/ship/${shippingId}/cancel`;
      console.log('Sending request to:', url);
      await axios.put(
        url,
        {},
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        }
      );
      toast.success('Đã hủy đơn giao hàng');
      onAction();
    } catch (err: any) {
      console.error('handleCancel error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      toast.error(err.response?.data?.message || 'Lỗi khi hủy đơn');
    }
  };

  const handleStatusUpdate = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as ShippingActionsProps['status'];
    if (!newStatus) {
      console.log('No status selected:', { shippingId, status });
      return;
    }
    console.log('handleStatusUpdate:', {
      shippingId,
      newStatus,
      currentStatus: status,
      token: localStorage.getItem('token'),
    });
    try {
      const url = `/api/admin/ship/ship/${shippingId}/status`;
      console.log('Sending request to:', url);
      await axios.put(
        url,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        }
      );
      toast.success(`Cập nhật trạng thái thành ${newStatus}`);
      onAction();
    } catch (err: any) {
      console.error('handleStatusUpdate error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    }
  };

  return (
    <div className="space-x-2">
      {status === 'accepted' && (
        <>
          <button
            onClick={handleAssign}
            className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors"
          >
            Duyệt
          </button>
          <button
            onClick={handleCancel}
            className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
          >
            Hủy
          </button>
        </>
      )}
      {['accepted', 'assigned', 'in_progress', 'delivering'].includes(status) && (
        <select
          onChange={handleStatusUpdate}
          className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
        >
          <option value="" disabled>
            Chọn trạng thái mới
          </option>
          {status === 'accepted' && (
            <>
              <option value="assigned">Đã duyệt</option>
              <option value="in_progress">Đang làm</option>
              <option value="delivering">Đang giao</option>
              <option value="success">Thành công</option harbour>
              <option value="failed">Đã hủy</option>
            </>
          )}
          {status === 'assigned' && (
            <>
              <option value="in_progress">Đang làm</option>
              <option value="delivering">Đang giao</option>
              <option value="success">Thành công</option>
              <option value="failed">Đã hủy</option>
            </>
          )}
          {status === 'in_progress' && (
            <>
              <option value="delivering">Đang giao</option>
              <option value="success">Thành công</option>
              <option value="failed">Đã hủy</option>
            </>
          )}
          {status === 'delivering' && (
            <>
              <option value="success">Thành công</option>
              <option value="failed">Đã hủy</option>
            </>
          )}
        </select>
      )}
      {['success', 'failed'].includes(status) && (
        <span className="text-gray-500">Đã xử lý</span>
      )}
    </div>
  );
};

export default ShippingActions;