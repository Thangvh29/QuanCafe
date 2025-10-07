import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { Personnel } from '../../types/types';
import { UserPlus, Pencil } from 'lucide-react';

interface PersonnelFormProps {
  personnel?: Personnel;
  onSubmit: (data: {
    name: string;
    hireDate: Date;
    shift: string;
    role: string;
    salary?: number;
    isActive: boolean;
  }) => void;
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
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    defaultValues: personnel || {
      name: '',
      hireDate: new Date(),
      shift: 'morning',
      role: 'waiter',
      salary: undefined,
      isActive: true,
    },
  });

  useEffect(() => {
    reset(
      personnel || {
        name: '',
        hireDate: new Date(),
        shift: 'morning',
        role: 'waiter',
        salary: undefined,
        isActive: true,
      }
    );
  }, [personnel, reset]);

  const onSubmitForm = (data: FormData) => {
    onSubmit(data);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
        {personnel?._id ? <Pencil className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
        {personnel?._id ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên'}
      </h2>

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
        {/* Tên */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên:</label>
          <input
            {...register('name', { required: 'Tên là bắt buộc' })}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        {/* Ngày tuyển */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Ngày tuyển:</label>
          <input
            type="date"
            {...register('hireDate', { required: 'Ngày tuyển là bắt buộc' })}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          {errors.hireDate && <p className="text-red-500 text-sm mt-1">{errors.hireDate.message}</p>}
        </div>

        {/* Ca làm */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Ca làm:</label>
          <select
            {...register('shift')}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="morning">Sáng</option>
            <option value="afternoon">Chiều</option>
            <option value="night">Đêm</option>
          </select>
        </div>

        {/* Vai trò */}
        <div>
            <label className="block text-sm font-medium text-gray-700">Vai trò:</label>
                <select
                    {...register('role')}
                    className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                    <option value="waiter">Phục vụ</option>
                    <option value="chef">Đầu bếp</option>
                    <option value="manager">Quản lý</option>
                    <option value="shipper">Shipper</option>
                    <option value="cashier">Thu ngân</option>
                    <option value="order">Order</option>
                    <option value="cleaner">Vệ sinh</option>
                    <option value="security">Bảo vệ</option>
                </select>
        </div>


        {/* Lương */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Lương (VND):</label>
          <input
            type="number"
            {...register('salary', { min: 0 })}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* Trạng thái */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Trạng thái:</label>
          <select
            {...register('isActive')}
            className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value={true}>Hoạt động</option>
            <option value={false}>Không hoạt động</option>
          </select>
        </div>

        {/* Nút hành động */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 px-4 rounded-md transition"
          >
            {personnel?._id ? 'Lưu thay đổi' : 'Thêm nhân viên'}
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

export default PersonnelForm;
