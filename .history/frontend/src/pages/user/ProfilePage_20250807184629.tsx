import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import { useAuth } from '../../context/AuthProvider';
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
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    console.log('ProfilePage useEffect, token:', token);
    if (!user || !role || role !== 'user') {
      console.log('Redirecting to login, user:', user, 'role:', role);
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchUser();
    }
  }, [user, role, navigate, location]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      console.log('Fetching user profile, token:', token);
      const response = await axios.put(`${API_BASE_URL}/api/user/profile/avatar`, formData, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        // Bỏ 'Content-Type': 'multipart/form-data' - axios sẽ tự động set
      });
      console.log('User profile fetched:', response.data.user);
      setProfile(response.data.user);
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      const message = err.response?.data?.message || 'Lỗi khi tải thông tin cá nhân';
      console.error('Fetch user error:', err.response?.status, message);
      toast.error(message);
      navigate('/login', { state: { from: location }, replace: true });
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
      ) : (
        <UserProfile user={profile} fetchUser={fetchUser} />
      )}
    </div>
  );
};

export default ProfilePage;