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

const VoucherManagement: React.FC<VoucherManagementProps> = ({
  vouchers,
  onVoucherUpdate,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const itemsPerPage = 10;

  const filteredVouchers = vouchers.filter(
    (v) =>
      (v.code.toLowerCase().includes(search.toLowerCase()) ||
        v.conditions.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter ? (statusFilter === 'active' ? v.isActive : !v.isActive) : true)
  );

  const paginatedVouchers = filteredVouchers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleEdit = (voucher: Voucher) => setEditingVoucher(voucher);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVoucher) return;

    try {
      await axios.put(
        `/api/admin/voucher/${editingVoucher._id}`,
        {
          discountPercentage: editingVoucher.discountPercentage,
          expiryDate: editingVoucher.expiryDate,
          conditions: editingVoucher.conditions,
          code: editingVoucher.code,
          maxDiscountAmount: editingVoucher.maxDiscountAmount,
          minOrderAmount: editingVoucher.minOrderAmount,
          usageLimit: editingVoucher.usageLimit,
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
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật voucher');
    }
  };

  const getStatusBadge = (active: boolean) => (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${
        active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
      }`}
    >
      {active ? 'Đang hoạt động' : 'Không hoạt động'}
    </span>
  );

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Quản lý Voucher</h2>
        <div className="text-sm text-gray-500">Tổng: {filteredVouchers.length}</div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Tìm kiếm theo mã hoặc điều kiện"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang hoạt động</option>
          <option value="inactive">Không hoạt động</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[1000px] table-auto">
          <thead className="bg-gray-50 text-gray-700 text-sm">
            <tr>
              <th className="px-4 py-3 text-left">Mã</th>
              <th className="px-4 py-3 text-left">Giảm (%)</th>
              <th className="px-4 py-3 text-left">Hết hạn</th>
              <th className="px-4 py-3 text-left">Điều kiện</th>
              <th className="px-4 py-3 text-left">Giảm tối đa</th>
              <th className="px-4 py-3 text-left">Đơn tối thiểu</th>
              <th className="px-4 py-3 text-left">Giới hạn</th>
              <th className="px-4 py-3 text-left">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {paginatedVouchers.length ? (
              paginatedVouchers.map((v) => (
                <tr key={v._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{v.code}</td>
                  <td className="px-4 py-3">{v.discountPercentage}%</td>
                  <td className="px-4 py-3">{format(new Date(v.expiryDate), 'dd/MM/yyyy HH:mm', { locale: vi })}</td>
                  <td className="px-4 py-3">{v.conditions}</td>
                  <td className="px-4 py-3">{v.maxDiscountAmount ? `${v.maxDiscountAmount}đ` : '∞'}</td>
                  <td className="px-4 py-3">{v.minOrderAmount ? `${v.minOrderAmount}đ` : 'Không'}</td>
                  <td className="px-4 py-3">{v.usageLimit || '∞'}</td>
                  <td className="px-4 py-3">{getStatusBadge(v.isActive)}</td>
                  <td className="px-4 py-3 text-center">
                    <VoucherActions
                      voucherId={v._id}
                      isActive={v.isActive}
                      onAction={onVoucherUpdate}
                      onEdit={() => handleEdit(v)}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-gray-500">
                  Không có voucher nào phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredVouchers.length > itemsPerPage && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
          >
            ← Trước
          </button>
          <span className="text-sm pt-1">
            Trang {currentPage} / {Math.ceil(filteredVouchers.length / itemsPerPage)}
          </span>
          <button
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={currentPage * itemsPerPage >= filteredVouchers.length}
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
          >
            Sau →
          </button>
        </div>
      )}

      {/* Modal chỉnh sửa */}
      {editingVoucher && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-center justify-center">
          <div className="bg-white w-full max-w-lg rounded-xl p-6 shadow-lg relative z-50">
            <h3 className="text-lg font-semibold mb-4">Chỉnh sửa Voucher</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              {[
                { label: 'Mã', name: 'code', type: 'text' },
                { label: 'Phần trăm giảm', name: 'discountPercentage', type: 'number' },
                { label: 'Ngày hết hạn', name: 'expiryDate', type: 'datetime-local' },
              ].map((field) => (
                <div key={field.name}>
                  <label className="text-sm font-medium text-gray-700">{field.label}</label>
                  <input
                    type={field.type}
                    value={
                      field.name === 'expiryDate'
                        ? editingVoucher.expiryDate.slice(0, 16)
                        : (editingVoucher as any)[field.name]
                    }
                    onChange={(e) =>
                      setEditingVoucher({ ...editingVoucher, [field.name]: field.type === 'number' ? Number(e.target.value) : e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
                    required
                  />
                </div>
              ))}
              {[
                { label: 'Điều kiện', name: 'conditions', type: 'textarea' },
                { label: 'Giảm tối đa (đ)', name: 'maxDiscountAmount' },
                { label: 'Đơn tối thiểu (đ)', name: 'minOrderAmount' },
                { label: 'Giới hạn sử dụng', name: 'usageLimit' },
              ].map((field) => (
                <div key={field.name}>
                  <label className="text-sm font-medium text-gray-700">{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea
                      value={(editingVoucher as any)[field.name] || ''}
                      onChange={(e) => setEditingVoucher({ ...editingVoucher, [field.name]: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
                      required
                    />
                  ) : (
                    <input
                      type="number"
                      value={(editingVoucher as any)[field.name] || ''}
                      onChange={(e) =>
                        setEditingVoucher({ ...editingVoucher, [field.name]: e.target.value ? Number(e.target.value) : undefined })
                      }
                      className="w-full px-3 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
                    />
                  )}
                </div>
              ))}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingVoucher(null)}
                  className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400 text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoucherManagement;
