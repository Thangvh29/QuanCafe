import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import axios, { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { User, Camera, Pencil, Lock, Upload, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import type { User as UserType } from '../../types/types';

interface UserProfileProps {
  user: UserType | null;
  fetchUser: () => void;
}

type ProfileFormData = {
  name: string;
  email: string;
  phone?: string;
  address?: string; // Thêm address
};

type PasswordFormData = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const UserProfile: React.FC<UserProfileProps> = ({ user, fetchUser }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'password' | 'avatar'>('info');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const token = localStorage.getItem('token');
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const fallbackAvatar = '/images/fallback-avatar.jpg';

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm<ProfileFormData>({
    defaultValues: user || { name: '', email: '', phone: '', address: '' },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch,
  } = useForm<PasswordFormData>();

  const newPassword = watch('newPassword');

  useEffect(() => {
    resetProfile(user || { name: '', email: '', phone: '', address: '' });
  }, [user, resetProfile]);

  const handleProfileSubmit = async (data: ProfileFormData) => {
    try {
      setLoading(true);
      const response = await axios.put(`${API_BASE_URL}/api/user/profile`, data, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Cập nhật thông tin thành công');
      setIsEditing(false);
      fetchUser();
      console.log('Profile updated:', response.data.user); // Debug
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Cập nhật thông tin thất bại');
      console.error('Update profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (data: PasswordFormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }
    try {
      setLoading(true);
      await axios.put(
        `${API_BASE_URL}/api/user/profile`,
        {
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        },
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      toast.success('Đổi mật khẩu thành công');
      resetPassword();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Đổi mật khẩu thất bại');
      console.error('Update password error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSubmit = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const file = event.target.files[0];
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      setAvatarLoading(true);
      const response = await axios.post(`${API_BASE_URL}/api/user/avatar`, formData, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Cập nhật avatar thành công');
      fetchUser();
      console.log('Avatar updated:', response.data.user); // Debug
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Cập nhật avatar thất bại');
      console.error('Update avatar error:', err);
    } finally {
      setAvatarLoading(false);
    }
  };

  const getAvatarUrl = (avatar?: string) => {
    return avatar ? `${API_BASE_URL}${avatar}` : fallbackAvatar;
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Hồ sơ cá nhân</h1>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-center mb-6">
          <button
            className={`px-4 py-2 mx-2 rounded-md font-medium ${
              activeTab === 'info' ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
            onClick={() => setActiveTab('info')}
          >
            Thông tin
          </button>
          <button
            className={`px-4 py-2 mx-2 rounded-md font-medium ${
              activeTab === 'password' ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
            onClick={() => setActiveTab('password')}
          >
            Đổi mật khẩu
          </button>
          <button
            className={`px-4 py-2 mx-2 rounded-md font-medium ${
              activeTab === 'avatar' ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
            onClick={() => setActiveTab('avatar')}
          >
            Avatar
          </button>
        </div>

        <AnimatePresence>
          {activeTab === 'info' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="text-center">
                <img
                  src={getAvatarUrl(user?.avatar)}
                  alt="User Avatar"
                  className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-gray-200"
                  onError={(e) => {
                    e.currentTarget.src = fallbackAvatar;
                  }}
                />
                <h2 className="text-2xl font-semibold text-gray-900">{user?.name}</h2>
                <p className="text-gray-600">{user?.email}</p>
                <p className="text-gray-600">{user?.phone || 'Chưa cập nhật số điện thoại'}</p>
                <p className="text-gray-600">{user?.address || 'Chưa cập nhật địa chỉ'}</p>
                <p className="text-gray-500 text-sm">
                  Tham gia: {user?.createdAt && format(new Date(user.createdAt), 'dd/MM/yyyy', { locale: vi })}
                </p>
              </div>

              {isEditing ? (
                <form onSubmit={handleSubmitProfile(handleProfileSubmit)} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                      Họ và tên
                    </label>
                    <input
                      id="name"
                      type="text"
                      {...registerProfile('name', { required: 'Họ và tên là bắt buộc' })}
                      className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                    />
                    {profileErrors.name && (
                      <p className="text-red-600 text-sm mt-1">{profileErrors.name.message}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...registerProfile('email', {
                        required: 'Email là bắt buộc',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Email không hợp lệ' },
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                    />
                    {profileErrors.email && (
                      <p className="text-red-600 text-sm mt-1">{profileErrors.email.message}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                      Số điện thoại
                    </label>
                    <input
                      id="phone"
                      type="text"
                      {...registerProfile('phone', {
                        pattern: { value: /^\d{10}$/, message: 'Số điện thoại không hợp lệ' },
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                    />
                    {profileErrors.phone && (
                      <p className="text-red-600 text-sm mt-1">{profileErrors.phone.message}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                      Địa chỉ
                    </label>
                    <input
                      id="address"
                      type="text"
                      {...registerProfile('address')}
                      className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin inline-block" /> : 'Lưu'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="text-center">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700"
                  >
                    <Pencil className="w-4 h-4" />
                    Chỉnh sửa thông tin
                  </button>
                </div>
              )}
            </motion.div>
          )}
          {activeTab === 'password' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <form onSubmit={handleSubmitPassword(handlePasswordSubmit)} className="space-y-4">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">
                    Mật khẩu hiện tại
                  </label>
                  <input
                    id="currentPassword"
                    type="password"
                    {...registerPassword('currentPassword', { required: 'Mật khẩu hiện tại là bắt buộc' })}
                    className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-red-600 text-sm mt-1">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    Mật khẩu mới
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    {...registerPassword('newPassword', {
                      required: 'Mật khẩu mới là bắt buộc',
                      minLength: { value: 6, message: 'Mật khẩu phải có ít nhất 6 ký tự' },
                    })}
                    className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-red-600 text-sm mt-1">{passwordErrors.newPassword.message}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    {...registerPassword('confirmPassword', {
                      required: 'Xác nhận mật khẩu là bắt buộc',
                      validate: (value) => value === newPassword || 'Mật khẩu không khớp',
                    })}
                    className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-amber-600 focus:border-amber-600"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-red-600 text-sm mt-1">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin inline-block" /> : 'Đổi mật khẩu'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
          {activeTab === 'avatar' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-lg p-6"
            >
              <div className="text-center space-y-4">
                <div className="mx-auto w-32 h-32 relative">
                  <img
                    src={getAvatarUrl(user?.avatar)}
                    alt="Current Avatar"
                    className="w-full h-full rounded-full object-cover border-4 border-gray-200"
                    onError={(e) => {
                      e.currentTarget.src = fallbackAvatar;
                    }}
                  />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Cập nhật avatar</h3>
                  <p className="text-gray-600 mb-4">
                    Nhấn vào biểu tượng camera trên avatar hoặc chọn file bên dưới để tải lên ảnh mới
                  </p>
                  <label className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-md cursor-pointer transition duration-200">
                    {avatarLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Upload className="w-5 h-5" />
                    )}
                    {avatarLoading ? 'Đang tải lên...' : 'Chọn ảnh mới'}
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                      className="hidden"
                      onChange={handleAvatarSubmit}
                      disabled={avatarLoading}
                    />
                  </label>
                </div>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>• Hỗ trợ định dạng: JPEG, PNG, GIF, WEBP</p>
                  <p>• Kích thước tối đa: 5MB</p>
                  <p>• Khuyến nghị: Ảnh vuông, tỷ lệ 1:1</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserProfile;