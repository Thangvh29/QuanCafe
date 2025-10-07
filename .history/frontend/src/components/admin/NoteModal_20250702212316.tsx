import React from 'react';
import { useForm } from 'react-hook-form';
import { FilePlus2 } from 'lucide-react';

interface NoteModalProps {
  personnelId: string;
  onSubmit: (id: string, data: { type: string; description: string }) => void;
  onCancel: () => void;
}

type FormData = {
  type: string;
  description: string;
};

const NoteModal: React.FC<NoteModalProps> = ({ personnelId, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { type: 'reward', description: '' },
  });

  const onSubmitForm = (data: FormData) => {
    onSubmit(personnelId, data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        {/* Tiêu đề */}
        <h2 className="text-xl font-semibold flex items-center gap-2 mb-4 text-amber-700">
          <FilePlus2 className="w-5 h-5" />
          Ghi chú cho nhân viên
        </h2>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          {/* Loại */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Loại ghi chú:</label>
            <select
              {...register('type', { required: 'Loại là bắt buộc' })}
              className="mt-1 w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="reward">🎉 Khen thưởng</option>
              <option value="error">⚠️ Lỗi</option>
            </select>
            {errors.type && (
              <p className="text-red-500 text-sm mt-1">{errors.type.message}</p>
            )}
          </div>

          {/* Mô tả */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Mô tả chi tiết:</label>
            <textarea
              rows={4}
              placeholder="Nhập nội dung ghi chú..."
              {...register('description', { required: 'Mô tả là bắt buộc' })}
              className="mt-1 w-full px-4 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
            )}
          </div>

          {/* Nút hành động */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white"
            >
              Lưu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteModal;
