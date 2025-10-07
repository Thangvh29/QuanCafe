import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import UserList from '../../components/admin/UserList';
import UserForm from '../../components/admin/UserForm';
import type { User } from '../../types/types';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get<{ users: User[] }>('/api/admin/users', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setUsers(response.data.users || []);
    } catch (error) {
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async (id: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get<{ user: User }>(`/api/admin/users/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setSelectedUser(response.data.user);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Không thể tải thông tin người dùng');
      setSelectedUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    if (id === 'new') {
      setIsCreating(true);
      setSelectedUser(null);
    } else {
      setIsCreating(false);
      fetchUser(id);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/users/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Xóa người dùng thành công');
      fetchUsers();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Xóa thất bại');
    }
  };

  const handleSubmit = async (data: { name: string; email: string; phone?: string; role: string }) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (selectedUser?._id && !isCreating) {
        await axios.put(`/api/admin/users/${selectedUser._id}`, data, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast.success('Cập nhật người dùng thành công');
      } else {
        await axios.post('/api/admin/users', { ...data, password: '123456' }, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast.success('Thêm người dùng thành công');
      }
      setSelectedUser(null);
      setIsCreating(false);
      fetchUsers();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi gửi dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setSelectedUser(null);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-amber-700 border-b pb-4">🎛️ Quản lý người dùng</h1>
      <div className="bg-white shadow-lg rounded-lg p-6 relative">
        {(selectedUser || isCreating) ? (
          <>
            <div className="mb-6">
              <button
                onClick={handleCancel}
                className="text-blue-600 hover:text-blue-800 flex items-center gap-2 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Quay lại danh sách
              </button>
            </div>
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {isCreating ? '🆕 Thêm người dùng' : '✏️ Chỉnh sửa người dùng'}
              </h2>
              {loading ? (
                <p className="text-gray-500 animate-pulse">⏳ Đang tải dữ liệu...</p>
              ) : (
                <UserForm user={selectedUser} onSubmit={handleSubmit} onCancel={handleCancel} />
              )}
            </div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 Danh sách người dùng</h2>
            {loading ? (
              <p className="text-gray-500 animate-pulse">⏳ Đang tải danh sách...</p>
            ) : (
              <UserList users={users} onEdit={handleEdit} onDelete={(id) => setConfirmDeleteId(id)} />
            )}
          </>
        )}
      </div>

      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h2 className="text-lg font-semibold mb-4">Xác nhận xóa</h2>
            <p className="text-sm text-gray-700 mb-4">Bạn có chắc chắn muốn xóa người dùng này?</p>
            <div className="flex justify-end space-x-3">
              <button
                className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200"
                onClick={() => setConfirmDeleteId(null)}
              >
                Hủy
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 hover:bg-red-700 text-white"
                onClick={() => {
                  handleDelete(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
