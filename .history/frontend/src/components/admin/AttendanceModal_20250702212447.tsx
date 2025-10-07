import React from 'react';
import { useForm } from 'react-hook-form';
import { CalendarClock } from 'lucide-react';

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
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { date: new Date(), status: 'present' },
  });

  const onSubmitForm = (data: FormData) => {
    onSubmit(personnelId, data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        {/* Tiêu đề */}
        <h2 className="text-xl font-semibold flex items-center gap-2 mb-4 text-amber-700">
          <CalendarClock className="w-5 h-5" />
          Chấm công cho nhân viên
        </h2>

        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          {/* Ngày */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Ngày:</label>
            <input
              type="date"
              {...register('date', { required: 'Ngày là bắt buộc' })}
              className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {errors.date && (
              <p className="text-red-500 text-sm mt-1">{errors.date.message}</p>
            )}
          </div>

          {/* Trạng thái */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Trạng thái:</label>
            <select
              {...register('status', { required: 'Trạng thái là bắt buộc' })}
              className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="present">✅ Có mặt</option>
              <option value="absent">❌ Vắng</option>
              <option value="late">⏰ Trễ</option>
            </select>
            {errors.status && (
              <p className="text-red-500 text-sm mt-1">{errors.status.message}</p>
            )}
          </div>

          {/* Nút hành động */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200 text-gray-700"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-700 text-white"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AttendanceModal;
