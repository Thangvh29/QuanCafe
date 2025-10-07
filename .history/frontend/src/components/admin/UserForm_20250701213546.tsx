import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import type { User } from '../../types/types';
import { UserPlus, Pencil } from 'lucide-react';

interface UserFormProps {
  user?: User;
  onSubmit: (data: { name: string; email: string; phone?: string; role: string }) => void;
  onCancel: () => void;
}

type FormData = {
  name: string;
  email: string;
  phone?: string;
  role: string;
};

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: user || { name: '', email: '', phone: '', role: 'user' },
  });

  useEffect(() => {
    reset(user || { name: '', email: '', phone: '', role: 'user' });
  }, [user, reset]);

  const onSubmitForm: SubmitHandler<FormData> = (data) => {
    onSubmit(data);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
        {user?._id ? <Pencil className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
        {user?._id ? 'Chỉnh sửa người dùng' : 'Thêm người dùng mới'}
      </h2>

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        {/* Tên */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên:</label>
          <input
            {...register('name', { required: 'Tên là bắt buộc' })}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="Nhập tên người dùng"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Email:</label>
          <input
            {...register('email', {
              required: 'Email là bắt buộc',
              pattern: { value: /^\S+@\S+$/i, message: 'Email không hợp lệ' },
            })}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="example@email.com"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>

        {/* Số điện thoại */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Số điện thoại:</label>
          <input
            {...register('phone')}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="Ví dụ: 0901234567"
          />
        </div>

        {/* Quyền */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Quyền:</label>
          <select
            {...register('role')}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="guest">Guest</option>
          </select>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition"
          >
            {user?._id ? 'Lưu thay đổi' : 'Thêm người dùng'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;
