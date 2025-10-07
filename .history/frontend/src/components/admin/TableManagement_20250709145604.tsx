import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface TableManagementProps {
  onTableUpdate: () => void;
  onClose: () => void;
}

const TableManagement: React.FC<TableManagementProps> = ({ onTableUpdate, onClose }) => {
  const [formData, setFormData] = useState({
    tableNumber: '',
    seatCount: '',
    description: '',
    position: 'Góc trái',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (!imageFile) {
        toast.error('Vui lòng chọn ảnh');
        return;
      }

      const data = new FormData();
      data.append('tableNumber', formData.tableNumber);
      data.append('seatCount', formData.seatCount);
      data.append('description', formData.description);
      data.append('position', formData.position);
      data.append('image', imageFile);

      // Thêm log để debug
      for (let [key, value] of data.entries()) {
        console.log(`${key}:`, value);
      }

      await axios.post('/api/admin/tables', data, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Thêm bàn thành công');
      setFormData({
        tableNumber: '',
        seatCount: '',
        description: '',
        position: 'Góc trái',
      });
      setImageFile(null);
      onTableUpdate();
      onClose();
    } catch (error) {
      console.error('Frontend error:', error.response?.data || error.message);
      toast.error(`Lỗi khi thêm bàn: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">🛠️ Thêm Bàn Mới</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Bàn *</label>
          <input
            type="number"
            value={formData.tableNumber}
            onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Chỗ Ngồi *</label>
          <input
            type="number"
            value={formData.seatCount}
            onChange={(e) => setFormData({ ...formData, seatCount: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Ảnh *</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Vị Trí *</label>
          <select
            value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          >
            <option value="Góc trái">Góc trái</option>
            <option value="Gần cửa">Gần cửa</option>
            <option value="Giữa phòng">Giữa phòng</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Mô Tả *</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Lưu
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default TableManagement;