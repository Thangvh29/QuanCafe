import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthProvider';
import UserProfile from '../../components/user/UserProfile';
import toast from 'react-hot-toast';
import type { User } from '../../types/types';

const ProfilePage: React.FC = () => {
  const { user, role, setRole, setUser } = useAuth(); // Lấy thêm setUser để reset trạng thái
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    console.log('ProfilePage useEffect - user:', user, 'role:', role, 'token:', token);

    // Kiểm tra trạng thái auth
    if (!token || !user || role !== 'user') {
      console.log('Redirecting to login - missing token or invalid role/user');
      localStorage.removeItem('token'); // Xóa token không hợp lệ
      setUser(null); // Reset user
      setRole('guest'); // Đặt lại role thành guest
      navigate('/login', { state: { from: location }, replace: true });
      return;
    }

    fetchUser();
  }, [user, role, token, navigate, location, setUser, setRole]);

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
      // Cập nhật user trong AuthProvider để đảm bảo đồng bộ
      setUser(response.data.user);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      console.error('Fetch user error:', {
        status: err.response?.status,
        message: err.response?.data?.message,
        error: err.message,
      });

      if (err.response?.status === 404) {
        console.log('User not found, clearing token and redirecting to login');
        localStorage.removeItem('token');
        setUser(null);
        setRole('guest');
        toast.error('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.');
        navigate('/login', { state: { from: location }, replace: true });
      } else if (err.response?.status === 401) {
        console.log('Unauthorized, clearing token and redirecting to login');
        localStorage.removeItem('token');
        setUser(null);
        setRole('guest');
        toast.error('Token không hợp lệ. Vui lòng đăng nhập lại.');
        navigate('/login', { state: { from: location }, replace: true });
      } else {
        toast.error(err.response?.data?.message || 'Lỗi khi tải thông tin cá nhân');
        setProfile(null); // Đặt profile về null để hiển thị lỗi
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
          <p className="text-red-500">Không thể tải thông tin cá nhân. Vui lòng thử lại.</p>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;