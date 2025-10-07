import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Table {
  _id?: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status?: 'available' | 'booked' | 'occupied';
}

interface TableManagementProps {
  onTableUpdate: () => void;
  onClose: () => void;
}

const TableManagement: React.FC<TableManagementProps> = ({ onTableUpdate, onClose }) => {
  const [formData, setFormData] = useState({
    tableNumber: '',
    seatCount: '',
    image: '',
    description: '',
    position: 'Góc trái',
  });
  const [isModalOpen, setIsModalOpen] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/tables', formData, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Thêm bàn thành công');
      setFormData({
        tableNumber: '',
        seatCount: '',
        image: '',
        description: '',
        position: 'Góc trái',
      });
      onTableUpdate();
      onClose();
    } catch (error) {
      toast.error(`Lỗi khi thêm bàn: ${(error as Error).message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <motion.form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-6 rounded-xl shadow-xl space-y-4"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <h3 className="text-xl font-bold text-gray-800 mb-2">Thêm Bàn Mới</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Số Bàn *</label>
          <input
            type="number"
            value={formData.tableNumber}
            onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Số Chỗ Ngồi *</label>
          <input
            type="number"
            value={formData.seatCount}
            onChange={(e) => setFormData({ ...formData, seatCount: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">URL Ảnh *</label>
          <input
            type="text"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            placeholder="Ví dụ: /uploads/table1.jpg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Mô Tả *</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Vị Trí *</label>
          <select
            value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
          >
            <option value="Góc trái">Góc trái</option>
            <option value="Gần cửa">Gần cửa</option>
            <option value="Giữa phòng">Giữa phòng</option>
          </select>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Lưu
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
          >
            Hủy
          </button>
        </div>
      </motion.form>
    </div>
  );
};

export default TableManagement;