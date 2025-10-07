import React, { useState, useEffect } from 'react';
import axios from 'axios';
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

const CommentHistory: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const url = `/api/admin/comment/comments/history?page=${currentPage}&limit=${itemsPerPage}${statusFilter ? `&status=${statusFilter}` : ''}`;
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
        setComments(response.data.comments || []);
        setLoading(false);
      } catch (err: any) {
        console.error('CommentHistory error:', {
          status: err.response?.status,
          data: err.response?.data,
          message: err.message,
        });
        toast.error(err.response?.data?.message || 'Lỗi khi tải lịch sử bình luận');
        setLoading(false);
      }
    };
    fetchHistory();
  }, [currentPage, statusFilter]);

  const filteredComments = comments.filter(
    (c) =>
      (c.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
        c.content?.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter ? c.status === statusFilter : true)
  );

  const ratingStars = (rating: number) => {
    return Array(5)
      .fill(0)
      .map((_, i) => (
        <span key={i} className={i < rating ? 'text-yellow-400' : 'text-gray-300'}>
          ★
        </span>
      ));
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mx-auto"></div>
        <p className="mt-2 text-gray-700">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Lịch sử bình luận</h2>

      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên, email hoặc nội dung"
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
          <option value="archived">Lưu trữ</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Tên người dùng</th>
              <th className="p-3 border-b">Email</th>
              <th className="p-3 border-b">Nội dung</th>
              <th className="p-3 border-b">Số sao</th>
              <th className="p-3 border-b">Thời gian</th>
              <th className="p-3 border-b">Trạng thái</th>
              <th className="p-3 border-b">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filteredComments.length > 0 ? (
              filteredComments.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{c.user?.name ?? 'N/A'}</td>
                  <td className="p-3 border-b">{c.user?.email ?? 'N/A'}</td>
                  <td className="p-3 border-b">{c.content}</td>
                  <td className="p-3 border-b">{ratingStars(c.rating)}</td>
                  <td className="p-3 border-b">
                    {format(new Date(c.createdAt), 'dd/MM/yyyy HH:mm', { locale: vi })}
                  </td>
                  <td className="p-3 border-b">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                        c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {c.status === 'active' ? 'Đang hoạt động' : 'Lưu trữ'}
                    </span>
                  </td>
                  <td className="p-3 border-b text-center">
                    <CommentActions commentId={c._id} onAction={() => fetchComments('history')} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-3 text-center text-gray-500 border-b">
                  Không có bình luận để hiển thị.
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
          disabled={currentPage * itemsPerPage >= filteredComments.length}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export default CommentHistory;