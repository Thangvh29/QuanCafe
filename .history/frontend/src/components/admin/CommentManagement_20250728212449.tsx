import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import CommentActions from './CommentActions';

interface Comment {
  _id: string;
  content: string;
  user: { _id: string; name: string; email: string };
  rating: number;
  status: 'active' | 'archived';
  createdAt: string;
}

interface CommentManagementProps {
  isHistory?: boolean;
  onAction: () => void;
  comments: Comment[];
}

const CommentManagement: React.FC<CommentManagementProps> = ({
  isHistory = false,
  onAction,
  comments,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredComments = comments.filter(
    (c) =>
      (c.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
        c.content?.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter ? c.status === statusFilter : true)
  );

  const paginatedComments = filteredComments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const statusBadge = (status: Comment['status']) => {
    const colorMap: Record<Comment['status'], string> = {
      active: 'bg-green-100 text-green-700',
      archived: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${colorMap[status]}`}>
        {status === 'active' ? 'Đang hoạt động' : 'Lưu trữ'}
      </span>
    );
  };

  const ratingStars = (rating: number) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <span key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-300'}>
          ★
        </span>
      ));
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          {isHistory ? 'Lịch sử bình luận' : 'Quản lý bình luận hôm nay'}
        </h2>
        <span className="text-sm text-gray-500">Tổng: {filteredComments.length}</span>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên, email hoặc nội dung"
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
          <option value="archived">Lưu trữ</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[800px] table-auto">
          <thead className="bg-gray-50 text-gray-700 text-sm">
            <tr>
              <th className="px-4 py-3 text-left">Tên người dùng</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Nội dung</th>
              <th className="px-4 py-3 text-left">Số sao</th>
              <th className="px-4 py-3 text-left">Thời gian</th>
              <th className="px-4 py-3 text-left">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {paginatedComments.length ? (
              paginatedComments.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{c.user?.name ?? 'N/A'}</td>
                  <td className="px-4 py-3">{c.user?.email ?? 'N/A'}</td>
                  <td className="px-4 py-3">{c.content}</td>
                  <td className="px-4 py-3">{ratingStars(c.rating)}</td>
                  <td className="px-4 py-3">
                    {format(new Date(c.createdAt), 'dd/MM/yyyy HH:mm', { locale: vi })}
                  </td>
                  <td className="px-4 py-3">{statusBadge(c.status)}</td>
                  <td className="px-4 py-3 text-center">
                    <CommentActions commentId={c._id} onAction={onAction} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                  Không có bình luận phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredComments.length > itemsPerPage && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
          >
            ← Trước
          </button>
          <span className="text-sm pt-1">
            Trang {currentPage} / {Math.ceil(filteredComments.length / itemsPerPage)}
          </span>
          <button
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={currentPage * itemsPerPage >= filteredComments.length}
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentManagement;