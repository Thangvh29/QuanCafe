import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthProvider';
import UserProfile from '../../components/user/UserProfile';
import toast from 'react-hot-toast';
import type { User } from '../../types/types';

const ProfilePage: React.FC = () => {
  const { user, role, setRole } = useAuth(); // Lấy user, role và setRole từ AuthProvider
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    console.log('ProfilePage useEffect - user:', user, 'role:', role, 'token:', token);

    // Kiểm tra xem người dùng đã đăng nhập và có vai trò 'user' chưa
    if (!token || !user || role !== 'user') {
      console.log('Redirecting to login - missing token or invalid role/user');
      localStorage.removeItem('token'); // Xóa token không hợp lệ
      setRole('guest'); // Đặt lại role thành guest
      navigate('/login', { state: { from: location }, replace: true });
      return;
    }

    fetchUser();
  }, [user, role, token, navigate, location, setRole]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      console.log('Fetching user profile with token:', token);
      
      const response = await axios.get<{ user: User }>(`${API_BASE_URL}/api/user/profile`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log('User profile fetched successfully:', response.data.user);
      setProfile(response.data.user);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.error('Fetch user error:', {
        status: err.response?.status,
        message: err.response?.data?.message,
        error: err.message,
      });

      if (err.response?.status === 404) {
        console.log('User not found, clearing token and redirecting to login');
        localStorage.removeItem('token'); // Xóa token không hợp lệ
        setRole('guest'); // Đặt lại role
        toast.error('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.');
        navigate('/login', { state: { from: location }, replace: true });
      } else if (err.response?.status === 401) {
        console.log('Unauthorized, clearing token and redirecting to login');
        localStorage.removeItem('token');
        setRole('guest');
        toast.error('Token không hợp lệ. Vui lòng đăng nhập lại.');
        navigate('/login', { state: { from: location }, replace: true });
      } else {
        toast.error(err.response?.data?.message || 'Lỗi khi tải thông tin cá nhân');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pt-16">
      {loading ? (
        <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
          <p className="text-gray-500 animate-pulse">⏳ Đang tải thông tin...</p>
        </div>
      ) : profile ? (
        <UserProfile user={profile} fetchUser={fetchUser} />
      ) : (
        <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
          <p className="text-red-500">Không thể tải thông tin cá nhân</p>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;