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
    watch,
  } = useForm<PasswordFormData>();

  const newPassword = watch('newPassword');

  useEffect(() => {
    resetProfile(user || { name: '', email: '', phone: '' });
  }, [user, resetProfile]);

  const handleProfileSubmit = async (data: ProfileFormData) => {
    try {
      setLoading(true);
      await axios.put(`${API_BASE_URL}/api/user/profile`, data, {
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
      await axios.put(`${API_BASE_URL}/api/user/profile/password`, {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Đổi mật khẩu thành công');
      resetPassword();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi đổi mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSubmit = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước ảnh không được vượt quá 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      setAvatarLoading(true);
      await axios.put(`${API_BASE_URL}/api/user/profile/avatar`, formData, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      toast.success('Cập nhật avatar thành công');
      fetchUser();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật avatar');
    } finally {
      setAvatarLoading(false);
    }
  };

  const getAvatarUrl = (avatar?: string) => {
    return avatar ? `${API_BASE_URL}${avatar}` : '/default-avatar.png';
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <p className="text-red-500 text-center">Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Hồ sơ người dùng</h1>
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`flex-1 py-3 text-center font-medium ${activeTab === 'info' ? 'border-b-2 border-amber-600 text-amber-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('info')}
          >
            Thông tin
          </button>
          <button
            className={`flex-1 py-3 text-center font-medium ${activeTab === 'password' ? 'border-b-2 border-amber-600 text-amber-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('password')}
          >
            Mật khẩu
          </button>
          <button
            className={`flex-1 py-3 text-center font-medium ${activeTab === 'avatar' ? 'border-b-2 border-amber-600 text-amber-600' : 'text-gray-500'}`}
            onClick={() => setActiveTab('avatar')}
          >
            Avatar
          </button>
        </div>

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
                    <label className="block text-sm font-medium text-gray-700">Họ và tên</label>
                    <input
                      type="text"
                      {...registerProfile('name', { required: 'Tên không được để trống' })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600"
                    />
                    {profileErrors.name && <p className="text-red-500 text-sm">{profileErrors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                      type="email"
                      {...registerProfile('email', { required: 'Email không được để trống', pattern: { value: /^\S+@\S+$/i, message: 'Email không hợp lệ' } })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600"
                    />
                    {profileErrors.email && <p className="text-red-500 text-sm">{profileErrors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
                    <input
                      type="text"
                      {...registerProfile('phone', { pattern: { value: /^(\+?[0-9]{1,4})?[0-9]{9,12}$/, message: 'Số điện thoại không hợp lệ' } })}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600"
                    />
                    {profileErrors.phone && <p className="text-red-500 text-sm">{profileErrors.phone.message}</p>}
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white py-2 px-4 rounded-md transition duration-200 flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        resetProfile();
                      }}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition duration-200"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6 text-amber-600" />
                    <div>
                      <p className="text-sm text-gray-500">Họ và tên</p>
                      <p className="text-lg font-medium text-gray-900">{user.name || 'Chưa thiết lập tên'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6 text-amber-600" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-lg font-medium text-gray-900">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6 text-amber-600" />
                    <div>
                      <p className="text-sm text-gray-500">Số điện thoại</p>
                      <p className="text-lg font-medium text-gray-900">{user.phone || 'Chưa cung cấp'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="w-6 h-6 text-amber-600" />
                    <div>
                      <p className="text-sm text-gray-500">Ngày tạo</p>
                      <p className="text-lg font-medium text-gray-900">
                        {format(new Date(user.createdAt), 'dd/MM/yyyy HH:mm', { locale: vi })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="mt-4 flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition duration-200"
                  >
                    <Pencil className="w-4 h-4" />
                    Chỉnh sửa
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
                  <label className="block text-sm font-medium text-gray-700">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    {...registerPassword('currentPassword', { required: 'Mật khẩu hiện tại là bắt buộc' })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-red-500 text-sm">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Mật khẩu mới</label>
                  <input
                    type="password"
                    {...registerPassword('newPassword', {
                      required: 'Mật khẩu mới là bắt buộc',
                      minLength: { value: 8, message: 'Mật khẩu mới phải dài ít nhất 8 ký tự' },
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-red-500 text-sm">{passwordErrors.newPassword.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    {...registerPassword('confirmPassword', {
                      required: 'Xác nhận mật khẩu là bắt buộc',
                      validate: (value) => value === newPassword || 'Mật khẩu xác nhận không khớp',
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-red-500 text-sm">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white py-2 px-4 rounded-md transition duration-200 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Đổi mật khẩu
                  </button>
                  <button
                    type="button"
                    onClick={() => resetPassword()}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition duration-200"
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
              className="bg-white rounded-lg shadow-lg p-6"
            >
              <div className="text-center space-y-4">
                <div className="mx-auto w-32 h-32 relative">
                  <img
                    src={getAvatarUrl(user.avatar)}
                    alt="Current Avatar"
                    className="w-full h-full rounded-full object-cover border-4 border-gray-200"
                    onError={(e) => {
                      e.currentTarget.src = '/default-avatar.png';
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