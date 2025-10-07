import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import UserList from '../../components/admin/UserList';
import UserForm from '../../components/admin/UserForm';
import type { User, ApiResponse } from '../../types/types';
import toast from 'react-hot-toast';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (id) fetchUser(id);
  }, [id]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get<ApiResponse>('/api/admin/users', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      console.log('Fetch users response:', response.data);
      if (response.data.users) setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchUser = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get<ApiResponse>(`/api/admin/users/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      console.log('Fetch user response:', response.data);
      if (response.data.user) setSelectedUser(response.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const handleEdit = (id: string) => {
    navigate(id === 'new' ? '/user/new' : `/user/${id}`);
  };

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/users/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleSubmit = async (data: { name: string; email: string; phone?: string; role: string }) => {
    try {
      const token = localStorage.getItem('token');
      if (selectedUser?._id) {
        await axios.put(`/api/admin/users/${selectedUser._id}`, data, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      } else {
        await axios.post('/api/admin/users', data, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
      }
      setSelectedUser(null);
      navigate('/user');
      fetchUsers();
    } catch (error) {
      console.error('Error submitting user:', error);
    }
  };
  
  const handleDelete = async (id: string) => {
    try {
      // ...
      await axios.delete(...);
      toast.success("Xóa người dùng thành công");
    } catch {
      toast.error("Lỗi khi xóa người dùng");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-800 border-b pb-2">Quản lý người dùng</h1>
      <div className="bg-white shadow rounded-lg p-6">
        {id && selectedUser ? (
          <UserForm user={selectedUser} onSubmit={handleSubmit} />
        ) : (
          <UserList users={users} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>
    </div>
  );
  
};

export default AdminDashboard;