import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import VoucherActions from './VoucherActions';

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

interface VoucherListProps {
  isHistory: boolean;
  vouchers: Voucher[];
  onAction: () => void;
}

const VoucherList: React.FC<VoucherListProps> = ({ isHistory, vouchers, onAction }) => {
  const [filteredVouchers, setFilteredVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        const response = await axios.get('/api/admin/vouchers', {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const fetchedVouchers = response.data.vouchers || [];
        setFilteredVouchers(
          fetchedVouchers.filter((voucher: Voucher) =>
            isHistory
              ? !voucher.isActive || new Date(voucher.expiryDate) < new Date()
              : voucher.isActive && new Date(voucher.expiryDate) >= new Date()
          )
        );
        setLoading(false);
      } catch (error) {
        toast.error(`Lỗi khi lấy danh sách voucher: ${(error as Error).message}`);
        setLoading(false);
      }
    };

    fetchVouchers();
  }, [isHistory, onAction]);

  const searchedVouchers = filteredVouchers.filter(
    (voucher) =>
      (voucher.code.toLowerCase().includes(search.toLowerCase()) ||
        voucher.conditions.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter ? (statusFilter === 'active' ? voucher.isActive : !voucher.isActive) : true)
  );

  const paginatedVouchers = searchedVouchers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) return <div className="text-center py-4">Đang tải...</div>;

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">
        {isHistory ? 'Lịch sử voucher' : 'Voucher hôm nay'}
      </h2>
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
                  <td className="p-3 border-b">{new Date(voucher.expiryDate).toLocaleString()}</td>
                  <td className="p-3 border-b">{voucher.conditions}</td>
                  <td className="p-3 border-b">{voucher.maxDiscountAmount ? `${voucher.maxDiscountAmount}đ` : 'Không giới hạn'}</td>
                  <td className="p-3 border-b">{voucher.minOrderAmount ? `${voucher.minOrderAmount}đ` : 'Không yêu cầu'}</td>
                  <td className="p-3 border-b">{voucher.usageLimit || 'Không giới hạn'}</td>
                  <td className="p-3 border-b">{voucher.isActive ? 'Đang hoạt động' : 'Không hoạt động'}</td>
                  <td className="p-3 border-b">
                    <VoucherActions voucherId={voucher._id} isActive={voucher.isActive} onAction={onAction} />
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
          disabled={currentPage * itemsPerPage >= searchedVouchers.length}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export default VoucherList;