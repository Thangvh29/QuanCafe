import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface VoucherActionsProps {
  voucherId: string;
  isActive: boolean;
  onAction: () => void;
}

const VoucherActions: React.FC<VoucherActionsProps> = ({ voucherId, isActive, onAction }) => {
  const handleDelete = async () => {
    if (!confirm('Bạn có chắc muốn xóa voucher này?')) return;
    console.log('handleDelete:', { voucherId, token: localStorage.getItem('token') });
    try {
      await axios.delete(`/api/admin/voucher/${voucherId}`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Xóa voucher thành công');
      onAction();
    } catch (error: any) {
      console.error('Error deleting voucher:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Lỗi khi xóa voucher');
    }
  };

  const handleToggleActive = async () => {
    console.log('handleToggleActive:', { voucherId, isActive: !isActive, token: localStorage.getItem('token') });
    try {
      await axios.put(
        `/api/admin/voucher/${voucherId}/toggle`,
        { isActive: !isActive },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success(`Đã ${isActive ? 'hủy kích hoạt' : 'kích hoạt'} voucher`);
      onAction();
    } catch (error: any) {
      console.error('Error toggling voucher active status:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái voucher');
    }
  };

  return (
    <div className="space-x-2">
      {isActive ? (
        <>
          <button
            onClick={handleToggleActive}
            className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Hủy kích hoạt
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Xóa
          </button>
        </>
      ) : (
        <>
          <button
            onClick={handleToggleActive}
            className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
          >
            Kích hoạt
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Xóa
          </button>
        </>
      )}
    </div>
  );
};

export default VoucherActions;