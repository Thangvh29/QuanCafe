import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import VoucherActions from './VoucherActions';
import axios from 'axios';

interface Voucher {
  _id: string;
  discountPercentage: number;
  expiryDate: string;
  conditions: string;
  isActive: boolean;
  code: string;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
  createdAt: string;
  updatedAt: string;
}

interface VoucherManagementProps {
  vouchers: Voucher[];
  onVoucherUpdate: () => void;
}

const VoucherManagement: React.FC<VoucherManagementProps> = ({ vouchers, onVoucherUpdate }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const itemsPerPage = 10;

  const filteredVouchers = vouchers.filter(
    (voucher) =>
      (voucher.code.toLowerCase().includes(search.toLowerCase()) ||
        voucher.conditions.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter ? (statusFilter === 'active' ? voucher.isActive : !voucher.isActive) : true)
  );

  const paginatedVouchers = filteredVouchers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleEdit = (voucher: Voucher) => {
    setEditingVoucher(voucher);
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingVoucher) return;

    try {
      console.log('handleEditSubmit:', { voucherId: editingVoucher._id, data: editingVoucher });
      await axios.put(
        `/api/admin/voucher/${editingVoucher._id}`,
        {
          discountPercentage: Number(editingVoucher.discountPercentage),
          expiryDate: editingVoucher.expiryDate,
          conditions: editingVoucher.conditions,
          code: editingVoucher.code,
          maxDiscountAmount: editingVoucher.maxDiscountAmount ? Number(editingVoucher.maxDiscountAmount) : undefined,
          minOrderAmount: editingVoucher.minOrderAmount ? Number(editingVoucher.minOrderAmount) : undefined,
          usageLimit: editingVoucher.usageLimit ? Number(editingVoucher.usageLimit) : undefined,
          isActive: editingVoucher.isActive,
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success('Cập nhật voucher thành công');
      setEditingVoucher(null);
      onVoucherUpdate();
    } catch (error: any) {
      console.error('Error updating voucher:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật voucher');
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Quản lý Voucher</h2>

      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo mã hoặc điều kiện"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="inactive">Không hoạt động</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Mã Voucher</th>
              <th className="p-3 border-b">Giảm giá (%)</th>
              <th className="p-3 border-b">Ngày hết hạn</th>
              <th className="p-3 border-b">Điều kiện</th>
              <th className="p-3 border-b">Giảm tối đa</th>
              <th className="p-3 border-b">Đơn tối thiểu</th>
              <th className="p-3 border-b">Giới hạn sử dụng</th>
              <th className="p-3 border-b">Trạng thái</th>
              <th className="p-3 border-b">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedVouchers.length > 0 ? (
              paginatedVouchers.map((voucher) => (
                <tr key={voucher._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{voucher.code}</td>
                  <td className="p-3 border-b">{voucher.discountPercentage}%</td>
                  <td className="p-3 border-b">
                    {format(new Date(voucher.expiryDate), 'dd/MM/yyyy HH:mm', { locale: vi })}
                  </td>
                  <td className="p-3 border-b">{voucher.conditions}</td>
                  <td className="p-3 border-b">{voucher.maxDiscountAmount ? `${voucher.maxDiscountAmount}đ` : 'Không giới hạn'}</td>
                  <td className="p-3 border-b">{voucher.minOrderAmount ? `${voucher.minOrderAmount}đ` : 'Không yêu cầu'}</td>
                  <td className="p-3 border-b">{voucher.usageLimit || 'Không giới hạn'}</td>
                  <td className="p-3 border-b">{voucher.isActive ? 'Đang hoạt động' : 'Không hoạt động'}</td>
                  <td className="p-3 border-b">
                    <VoucherActions
                      voucherId={voucher._id}
                      isActive={voucher.isActive}
                      onAction={onVoucherUpdate}
                      onEdit={() => handleEdit(voucher)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="p-3 text-center text-gray-500 border-b">
                  Không có voucher để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editingVoucher && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Chỉnh sửa Voucher</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Mã Voucher</label>
                <input
                  type="text"
                  value={editingVoucher.code}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, code: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Phần trăm giảm giá</label>
                <input
                  type="number"
                  value={editingVoucher.discountPercentage}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, discountPercentage: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                  min="0"
                  max="100"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Ngày hết hạn</label>
                <input
                  type="datetime-local"
                  value={editingVoucher.expiryDate.slice(0, 16)}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, expiryDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Điều kiện</label>
                <textarea
                  value={editingVoucher.conditions}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, conditions: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Giảm tối đa (đ)</label>
                <input
                  type="number"
                  value={editingVoucher.maxDiscountAmount || ''}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, maxDiscountAmount: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Đơn tối thiểu (đ)</label>
                <input
                  type="number"
                  value={editingVoucher.minOrderAmount || ''}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, minOrderAmount: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Giới hạn sử dụng</label>
                <input
                  type="number"
                  value={editingVoucher.usageLimit || ''}
                  onChange={(e) => setEditingVoucher({ ...editingVoucher, usageLimit: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVoucher(null)}
                  className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex justify-center gap-2 mt-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Trước
        </button>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage * itemsPerPage >= filteredVouchers.length}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export default VoucherManagement;