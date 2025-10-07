import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthProvider';
import NavbarUser from '../../components/user/NavbarUser';
import UserProfile from '../../components/user/UserProfile';
import toast from 'react-hot-toast';
import type { User } from '../../types/types';

const ProfilePage: React.FC = () => {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !role || role !== 'user') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchUser();
    }
  }, [user, role, navigate, location]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const response = await axios.get<{ user: User }>('/api/user/profile', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setProfile(response.data.user);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi tải thông tin cá nhân');
      navigate('/login', { state: { from: location }, replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <NavbarUser />
      <div className="pt-16">
        {loading ? (
          <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
            <p className="text-gray-500 animate-pulse">⏳ Đang tải thông tin...</p>
          </div>
        ) : (
          <UserProfile user={profile} fetchUser={fetchUser} />
        )}
      </div>
    </div>
  );
};

export default ProfilePage;