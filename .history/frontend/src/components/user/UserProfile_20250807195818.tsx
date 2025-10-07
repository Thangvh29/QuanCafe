```typescript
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
  address?: string;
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
      await axios.put(`${API_BASE_URL}/api/user/profile`, data, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Cập nhật thông tin thành công');
      setIsEditing(false);
      fetchUser();
      console.log('Profile updated:', data); // Debug
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật thông tin');
      console.error('Update profile error:', err);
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

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Kích thước file không được vượt quá 5MB');
      return;
    }

    // Validate file type
    if (!file.type.match(/^image\/(jpeg|jpg|png|gif|webp)$/)) {
      toast.error('Chỉ hỗ trợ các định dạng: JPEG, PNG, GIF, WEBP');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      setAvatarLoading(true);
      await axios.put(`${API_BASE_URL}/api/user/profile/avatar`, formData, {
        withCredentials: true,
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
      e.target.value = '';
    }
  };

  const tabs = [
    { id: 'info', label: 'Thông tin', icon: User },
    { id: 'password', label: 'Đổi mật khẩu', icon: Lock },
    { id: 'avatar', label: 'Avatar', icon: Camera },
  ];

  const fallbackCover = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80';
  const fallbackAvatar = '/images/placeholder.jpg';

  const getAvatarUrl = (avatarPath: string | undefined) => {
    if (!avatarPath) return fallbackAvatar;
    if (avatarPath.startsWith('http')) return avatarPath;
    return `${API_BASE_URL}${avatarPath.startsWith('/') ? '' : '/'}${avatarPath}`;
  };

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
              src={getAvatarUrl(user?.avatar)}
              alt="Avatar"
              className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-white shadow-lg object-cover"
              onError={(e) => {
                e.currentTarget.src = fallbackAvatar;
              }}
            />
            <label className="absolute bottom-0 right-0 bg-amber-600 text-white rounded-full p-2 cursor-pointer hover:bg-amber-700 transition-colors duration-200 shadow-lg">
              {avatarLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
              <input 
                type="file" 
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp" 
                className="hidden" 
                onChange={handleAvatarSubmit}
                disabled={avatarLoading}
              />
            </label>
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">{user?.name || 'Người dùng'}</h1>
            <p className="text-gray-500">
              Tham gia: {user?.createdAt ? format(new Date(user.createdAt), 'dd/MM/yyyy', { locale: vi }) : 'N/A'}
            </p>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tên:</label>
                    <input
                      {...registerProfile('name', { required: 'Tên là bắt buộc' })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Nhập tên người dùng"
                    />
                    {profileErrors.name && <p className="text-red-500 text-sm mt-1">{profileErrors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email:</label>
                    <input
                      type="email"
                      {...registerProfile('email', {
                        required: 'Email là bắt buộc',
                        pattern: { value: /^\S+@\S+$/i, message: 'Email không hợp lệ' },
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="example@email.com"
                    />
                    {profileErrors.email && <p className="text-red-500 text-sm mt-1">{profileErrors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại:</label>
                    <input
                      type="tel"
                      {...registerProfile('phone', {
                        pattern: { value: /^(\+?[0-9]{1,4})?[0-9]{9,12}$/, message: 'Số điện thoại không hợp lệ' },
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Ví dụ: 0901234567"
                    />
                    {profileErrors.phone && <p className="text-red-500 text-sm mt-1">{profileErrors.phone.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ:</label>
                    <input
                      {...registerProfile('address')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      placeholder="Nhập địa chỉ nơi ở"
                    />
                    {profileErrors.address && <p className="text-red-500 text-sm mt-1">{profileErrors.address.message}</p>}
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 text-white py-2 px-4 rounded-md transition duration-200 flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      Lưu thay đổi
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        resetProfile(user || { name: '', email: '', phone: '', address: '' });
                      }}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition duration-200"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="block text-sm font-medium text-gray-500 mb-1">Tên</span>
                      <span className="text-gray-900">{user?.name || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="block text-sm font-medium text-gray-500 mb-1">Email</span>
                      <span className="text-gray-900">{user?.email || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="block text-sm font-medium text-gray-500 mb-1">Số điện thoại</span>
                      <span className="text-gray-900">{user?.phone || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="block text-sm font-medium text-gray-500 mb-1">Địa chỉ</span>
                      <span className="text-gray-900">{user?.address || 'Chưa cập nhật'}</span>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <span className="block text-sm font-medium text-gray-500 mb-1">Ngày tham gia</span>
                      <span className="text-gray-900">
                        {user?.createdAt ? format(new Date(user.createdAt), 'dd/MM/yyyy', { locale: vi }) : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 bg-amber-600 text-white px-6 py-2 rounded-md hover:bg-amber-700 transition duration-200"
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
              key="password"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-lg p-6"
            >
              <form onSubmit={handleSubmitPassword(handlePasswordSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu hiện tại:</label>
                  <input
                    type="password"
                    {...registerPassword('currentPassword', { required: 'Mật khẩu hiện tại là bắt buộc' })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Nhập mật khẩu hiện tại"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="text-red-500 text-sm mt-1">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới:</label>
                  <input
                    type="password"
                    {...registerPassword('newPassword', {
                      required: 'Mật khẩu mới là bắt buộc',
                      minLength: { value: 8, message: 'Mật khẩu mới phải dài ít nhất 8 ký tự' },
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Nhập mật khẩu mới"
                  />
                  {passwordErrors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">{passwordErrors.newPassword.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu mới:</label>
                  <input
                    type="password"
                    {...registerPassword('confirmPassword', {
                      required: 'Vui lòng xác nhận mật khẩu mới',
                      validate: (value) => value === newPassword || 'Mật khẩu xác nhận không khớp',
                    })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    placeholder="Nhập lại mật khẩu mới"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">{passwordErrors.confirmPassword.message}</p>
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
```