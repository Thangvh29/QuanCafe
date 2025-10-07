import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import type { User } from '../../types/types';

interface UserFormProps {
  user?: User;
  onSubmit: (data: { name: string; email: string; phone?: string; role: string }) => void;
}

type FormData = {
  name: string;
  email: string;
  phone?: string;
  role: string;
};

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: user || { name: '', email: '', phone: '', role: 'user' },
  });

  // Cập nhật form khi user thay đổi
  useEffect(() => {
    if (user) {
      reset(user);
    } else {
      reset({ name: '', email: '', phone: '', role: 'user' });
    }
  }, [user, reset]);

  const onSubmitForm: SubmitHandler<FormData> = (data) => {
    onSubmit(data);
  };

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">
        {user?._id ? 'Chỉnh sửa người dùng' : 'Thêm người dùng'}
      </h2>
      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên:</label>
          <input
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            {...register('name', { required: 'Tên là bắt buộc' })}
          />
          {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Email:</label>
          <input
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            {...register('email', {
              required: 'Email là bắt buộc',
              pattern: /^\S+@\S+$/i,
            })}
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Số điện thoại:</label>
          <input
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            {...register('phone')}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Quyền:</label>
          <select
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            {...register('role')}
          >
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="guest">Guest</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition"
        >
          {user?._id ? 'Lưu thay đổi' : 'Thêm người dùng'}
        </button>
      </form>
    </div>
  );
};

export default UserForm;
