import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import UserList from '../../components/admin/UserList';
import UserForm from '../../components/admin/UserForm';
import type { User } from '../../types/types';
import toast from 'react-hot-toast';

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
      console.log('Fetched users:', response.data);
      setUsers(response.data.users || []);
    } catch (error) {
      toast.error('Không thể tải danh sách người dùng');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async (id: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      console.log('Fetching user with ID:', id);
      const response = await axios.get<{ user: User }>(`/api/admin/users/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      console.log('Fetched user:', response.data);
      setSelectedUser(response.data.user);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.error('Error fetching user:', err.response?.status, err.response?.data);
      toast.error(err.response?.data?.message || 'Không thể tải thông tin người dùng');
      setSelectedUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    console.log('Edit user:', id);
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
      console.error('Error deleting user:', error);
    }
  };

  const handleSubmit = async (data: { name: string; email: string; phone?: string; role: string }) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (selectedUser?._id && !isCreating) {
        console.log('Updating user:', selectedUser._id, data);
        await axios.put(`/api/admin/users/${selectedUser._id}`, data, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast.success('Cập nhật người dùng thành công');
      } else {
        console.log('Creating new user:', data);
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
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    console.log('Cancel form');
    setSelectedUser(null);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800 border-b pb-2">Quản lý người dùng</h1>
      <div className="bg-white shadow rounded-lg p-6">
        {selectedUser || isCreating ? (
          <>
            <button
              onClick={handleCancel}
              className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
            >
              ← Quay lại danh sách
            </button>
            {loading ? (
              <p className="text-gray-500">Đang tải dữ liệu...</p>
            ) : (
              <UserForm user={selectedUser} onSubmit={handleSubmit} onCancel={handleCancel} />
            )}
          </>
        ) : (
          <>
            {loading ? (
              <p className="text-gray-500">Đang tải danh sách người dùng...</p>
            ) : (
              <UserList users={users} onEdit={handleEdit} onDelete={(id) => setConfirmDeleteId(id)} />
            )}
          </>
        )}
      </div>

      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
            <h2 className="text-lg font-semibold mb-4">Xác nhận xóa</h2>
            <p className="text-sm text-gray-700 mb-4">Bạn có chắc chắn muốn xóa người dùng này?</p>
            <div className="flex justify-end space-x-2">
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