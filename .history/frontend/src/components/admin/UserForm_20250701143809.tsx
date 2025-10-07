import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User } from '../../types/types';

interface UserFormProps {
  user?: User;
  onSubmit: (data: { name: string; email: string; phone?: string; role: string }) => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onSubmit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: user || { name: '', email: '', phone: '', role: 'user' },
  });

  const onSubmitForm = (data: any) => {
    onSubmit(data);
  };

  return (
    <div>
      <h2>{user?._id ? 'Chỉnh sửa người dùng' : 'Thêm người dùng'}</h2>
      <form onSubmit={handleSubmit(onSubmitForm)}>
        <label>Tên:</label>
        <input {...register('name', { required: 'Tên là bắt buộc' })} />
        {errors.name && <span>{errors.name.message}</span>}
        <label>Email:</label>
        <input {...register('email', { required: 'Email là bắt buộc', pattern: /^\S+@\S+$/i })} />
        {errors.email && <span>{errors.email.message}</span>}
        <label>Số điện thoại:</label>
        <input {...register('phone')} />
        <label>Quyền:</label>
        <select {...register('role')}>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="guest">Guest</option>
        </select>
        <button type="submit">{user?._id ? 'Lưu' : 'Thêm'}</button>
      </form>
    </div>
  );
};

export default UserForm;