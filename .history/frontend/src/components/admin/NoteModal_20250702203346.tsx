import React from 'react';
import { useForm } from 'react-hook-form';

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
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: { type: 'reward', description: '' },
  });

  const onSubmitForm = (data: FormData) => {
    onSubmit(personnelId, data);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full">
        <h2 className="text-lg font-semibold mb-4">Ghi chú</h2>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Loại:</label>
            <select className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('type', { required: 'Loại là bắt buộc' })}>
              <option value="reward">Khen thưởng</option>
              <option value="error">Lỗi</option>
            </select>
            {errors.type && <p className="text-red-500 text-sm">{errors.type.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Mô tả:</label>
            <textarea className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500" {...register('description', { required: 'Mô tả là bắt buộc' })} />
            {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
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

export default NoteModal;