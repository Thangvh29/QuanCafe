import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface VoucherActionsProps {
  voucherId: string;
  isActive: boolean;
  onAction: () => void;
  onEdit: () => void;
}

const VoucherActions: React.FC<VoucherActionsProps> = ({ voucherId, isActive, onAction, onEdit }) => {
  const handleDelete = async () => {
    if (!confirm('Bạn có chắc muốn xóa voucher này?')) return;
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
    <div className="flex flex-wrap gap-2">
      <button
        onClick={onEdit}
        className="min-w-[100px] px-3 py-1.5 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600 transition"
      >
        Sửa
      </button>

      <button
        onClick={handleToggleActive}
        className={`min-w-[100px] px-3 py-1.5 text-sm rounded-md transition text-white ${
          isActive ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-green-500 hover:bg-green-600'
        }`}
      >
        {isActive ? 'Hủy kích hoạt' : 'Kích hoạt'}
      </button>

      <button
        onClick={handleDelete}
        className="min-w-[100px] px-3 py-1.5 bg-red-500 text-white text-sm rounded-md hover:bg-red-600 transition"
      >
        Xóa
      </button>
    </div>
  );
};

export default VoucherActions;
