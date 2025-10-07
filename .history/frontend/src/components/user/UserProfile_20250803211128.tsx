import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import axios, { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { User, Camera, Pencil, Lock, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import config from '../../config';
import type { User as UserType } from '../../types/types';

interface UserProfileProps {
  user: UserType | null;
  fetchUser: () => void;
}

type ProfileFormData = {
  name: string;
  email: string;
  phone?: string;
};

type PasswordFormData = {
  currentPassword: string;
  newPassword: string;
};

const UserProfile: React.FC<UserProfileProps> = ({ user, fetchUser }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'password' | 'avatar'>('info');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm<ProfileFormData>({
    defaultValues: user || { name: '', email: '', phone: '' },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm<PasswordFormData>();

  useEffect(() => {
    resetProfile(user || { name: '', email: '', phone: '' });
  }, [user, resetProfile]);

  const handleProfileSubmit = async (data: ProfileFormData) => {
    try {
      setLoading(true);
      await axios.put(`${config.API_URL}/api/user/profile`, data, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Cập nhật thông tin thành công');
      setIsEditing(false);
      fetchUser();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (data: PasswordFormData) => {
    try {
      setLoading(true);
      await axios.put(`${config.API_URL}/api/user/profile/password`, data, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Đổi mật khẩu thành công');
      resetPassword();
      fetchUser();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi đổi mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSubmit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const formData = new FormData();
    formData.append('avatar', e.target.files[0]);
    try {
      setLoading(true);
      await axios.put(`${config.API_URL}/api/user/profile/avatar`, formData, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Cập nhật avatar thành công');
      fetchUser();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật avatar');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'info', label: 'Thông tin', icon: User },
    { id: 'password', label: 'Đổi mật khẩu', icon: Lock },
    { id: 'avatar', label: 'Avatar', icon: Camera },
  ];

  const fallbackCover = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80';
  const fallbackAvatar = '/images/placeholder.jpg';

  return (
    <div className="relative w-full min-h-[calc(100vh-4rem)] bg-gray-100">
      {/* Cover Photo */}
      <div className="relative h-64 sm:h-80 w-full bg-cover bg-center" style={{ backgroundImage: `url(${fallbackCover})` }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-transparent" />
      </div>

      {/* Profile Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24">
        {/* Avatar and Name */}
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 mb-8">
          <div className="relative">
            <img
              src={user?.avatar || fallbackAvatar}
              alt="Avatar"
              className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-white shadow-lg object-cover"
              onError={(e) => (e.currentTarget.src = fallbackAvatar)}
            />
            {activeTab === 'avatar' && (
              <label className="absolute bottom-0 right-0 bg-amber-600 text-white rounded-full p-2 cursor-pointer hover:bg-amber-700 transition">
                <Upload className="w-5 h-5" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarSubmit} />
              </label>
            )}
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">{user?.name || 'Người dùng'}</h1>
            <p className="text-gray-500">Tham gia: {user?.createdAt ? format(new Date(user.createdAt), 'dd/MM/yyyy', { locale: vi }) : 'N/A'}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as 'info' | 'password' | 'avatar');
                setIsEditing(false);
              }}
              className={`flex items-center gap-2 px-4 py-2 font-medium text-sm transition-all ${
                activeTab === tab.id ? 'border-b-2 border-amber-600 text-amber-700' : 'text-gray-600 hover:text-amber-600'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'info' && (
            <motion.div
              key="info"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-lg p-6"
            >
              {isEditing ? (
                <form onSubmit={handleSubmitProfile(handleProfileSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Tên:</label>
                    <input
                      {...registerProfile('name', { required: 'Tên là bắt buộc' })}
                      className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="Nhập tên người dùng"
                    />
                    {profileErrors.name && <p className="text-red-500 text-sm mt-1">{profileErrors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email:</label>
                    <input
                      {...registerProfile('email', {
                        required: 'Email là bắt buộc',
                        pattern: { value: /^\S+@\S+$/i, message: 'Email không hợp lệ' },
                      })}
                      className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="example@email.com"
                    />
                    {profileErrors.email && <p className="text-red-500 text-sm mt-1">{profileErrors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Số điện thoại:</label>
                    <input
                      {...registerProfile('phone', {
                        pattern: { value: /^(\+?[0-9]{1,4})?[0-9]{9,12}$/, message: 'Số điện thoại không hợp lệ' },
                      })}
                      className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="Ví dụ: 0901234567"
                    />
                    {profileErrors.phone && <p className="text-red-500 text-sm mt-1">{profileErrors.phone.message}</p>}
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition disabled:opacity-50"
                    >
                      Lưu thay đổi
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <span className="font-medium text-gray-700">Tên:</span> {user?.name || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Email:</span> {user?.email || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Số điện thoại:</span> {user?.phone || 'N/A'}
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-md hover:bg-amber-700 transition"
                  >
                    <Pencil className="w-4 h-4" /> Chỉnh sửa
                  </button>
                </div>
              )}
            </motion.div>
          )}
          {activeTab === 'password' && (
            <motion.div
              key="password"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-lg p-6"
            >
              <form onSubmit={handleSubmitPassword(handlePasswordSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Mật khẩu hiện tại:</label>
                  <input
                    type="password"
                    {...registerPassword('currentPassword', { required: 'Mật khẩu hiện tại là bắt buộc' })}
                    className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Nhập mật khẩu hiện tại"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-red-500 text-sm mt-1">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Mật khẩu mới:</label>
                  <input
                    type="password"
                    {...registerPassword('newPassword', {
                      required: 'Mật khẩu mới là bắt buộc',
                      minLength: { value: 8, message: 'Mật khẩu mới phải dài ít nhất 8 ký tự' },
                    })}
                    className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="Nhập mật khẩu mới"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">{passwordErrors.newPassword.message}</p>
                  )}
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition disabled:opacity-50"
                  >
                    Đổi mật khẩu
                  </button>
                  <button
                    type="button"
                    onClick={() => resetPassword()}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            </motion.div>
          )}
          {activeTab === 'avatar' && (
            <motion.div
              key="avatar"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-lg p-6 text-center"
            >
              <p className="text-gray-700 mb-4">Nhấn vào avatar để chọn ảnh mới</p>
              <p className="text-sm text-gray-500">Hỗ trợ định dạng: JPEG, PNG, GIF, WEBP (tối đa 5MB)</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserProfile;