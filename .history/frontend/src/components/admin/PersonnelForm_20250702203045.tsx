import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { Personnel } from '../../types/types';

interface PersonnelFormProps {
  personnel?: Personnel;
  onSubmit: (data: { name: string; hireDate: Date; shift: string; role: string; salary?: number; isActive: boolean }) => void;
  onCancel: () => void;
}

type FormData = {
  name: string;
  hireDate: Date;
  shift: string;
  role: string;
  salary?: number;
  isActive: boolean;
};

const PersonnelForm: React.FC<PersonnelFormProps> = ({ personnel, onSubmit, onCancel }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    defaultValues: personnel || { name: '', hireDate: new Date(), shift: 'morning', role: 'waiter', salary: undefined, isActive: true },
  });

  useEffect(() => {
    reset(personnel || { name: '', hireDate: new Date(), shift: 'morning', role: 'waiter', salary: undefined, isActive: true });
  }, [personnel, reset]);

  const onSubmitForm = (data: FormData) => {
    onSubmit(data);
  };

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">{personnel?._id ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên'}</h2>
      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên:</label>
          <input className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('name', { required: 'Tên là bắt buộc' })} />
          {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Ngày tuyển:</label>
          <input type="date" className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('hireDate', { required: 'Ngày tuyển là bắt buộc' })} />
          {errors.hireDate && <p className="text-red-500 text-sm">{errors.hireDate.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Ca làm:</label>
          <select className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('shift')}>
            <option value="morning">Sáng</option>
            <option value="afternoon">Chiều</option>
            <option value="night">Đêm</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Vai trò:</label>
          <select className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('role')}>
            <option value="waiter">Phục vụ</option>
            <option value="chef">Đầu bếp</option>
            <option value="manager">Quản lý</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Lương (VND):</label>
          <input type="number" className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('salary', { min: 0 })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Trạng thái:</label>
          <select className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('isActive')}>
            <option value={true}>Hoạt động</option>
            <option value={false}>Không hoạt động</option>
          </select>
        </div>
        <div className="flex space-x-2">
          <button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition">
            {personnel?._id ? 'Lưu thay đổi' : 'Thêm nhân viên'}
          </button>
          <button type="button" onClick={onCancel} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md transition">
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonnelForm;