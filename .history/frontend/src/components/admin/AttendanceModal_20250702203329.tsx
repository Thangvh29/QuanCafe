import React from 'react';
import { useForm } from 'react-hook-form';

interface AttendanceModalProps {
  personnelId: string;
  onSubmit: (id: string, data: { date: Date; status: string }) => void;
  onCancel: () => void;
}

type FormData = {
  date: Date;
  status: string;
};

const AttendanceModal: React.FC<AttendanceModalProps> = ({ personnelId, onSubmit, onCancel }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: { date: new Date(), status: 'present' },
  });

  const onSubmitForm = (data: FormData) => {
    onSubmit(personnelId, data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
        <h2 className="text-lg font-semibold mb-4">Chấm công</h2>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Ngày:</label>
            <input type="date" className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('date', { required: 'Ngày là bắt buộc' })} />
            {errors.date && <p className="text-red-500 text-sm">{errors.date.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Trạng thái:</label>
            <select className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('status', { required: 'Trạng thái là bắt buộc' })}>
              <option value="present">Hiện diện</option>
              <option value="absent">Vắng</option>
              <option value="late">Trễ</option>
            </select>
            {errors.status && <p className="text-red-500 text-sm">{errors.status.message}</p>}
          </div>
          <div className="flex justify-end space-x-2">
            <button type="button" onClick={onCancel} className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200">Hủy</button>
            <button type="submit" className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-700 text-white">Lưu</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AttendanceModal;