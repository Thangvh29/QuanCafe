import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Select, Button } from '../CommonComponents'; // Giả sử bạn có các component này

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
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    if (!formData.tableNumber.trim()) {
      toast.error('Số bàn không được để trống');
      return false;
    }
    const tableNumber = parseInt(formData.tableNumber);
    if (isNaN(tableNumber) || tableNumber <= 0) {
      toast.error('Số bàn phải là số nguyên dương');
      return false;
    }
    if (!formData.seatCount.trim()) {
      toast.error('Số chỗ ngồi không được để trống');
      return false;
    }
    const seatCount = parseInt(formData.seatCount);
    if (isNaN(seatCount) || seatCount <= 0) {
      toast.error('Số chỗ ngồi phải là số nguyên dương');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Mô tả không được để trống');
      return false;
    }
    if (!formData.position) {
      toast.error('Vị trí không được để trống');
      return false;
    }
    if (!imageFile) {
      toast.error('Vui lòng chọn hình ảnh');
      return false;
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(imageFile.type)) {
      toast.error('Chỉ chấp nhận file ảnh JPEG/PNG/GIF/WebP');
      return false;
    }
    if (imageFile.size > 5 * 1024 * 1024) {
      toast.error('Ảnh vượt quá 5MB');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const data = new FormData();
      data.append('tableNumber', parseInt(formData.tableNumber).toString());
      data.append('seatCount', parseInt(formData.seatCount).toString());
      data.append('description', formData.description.trim());
      data.append('position', formData.position);
      if (imageFile) data.append('image', imageFile);

      const response = await axios.post('/api/admin/booking/tables', data, {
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
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      onTableUpdate();
      onClose();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || (error as Error).message || 'Lỗi khi thêm bàn';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImageFile(file);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">🛠️ Thêm Bàn Mới</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Bàn *</label>
          <Input
            type="number"
            value={formData.tableNumber}
            onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
            placeholder="Nhập số bàn"
            disabled={isLoading}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Chỗ Ngồi *</label>
          <Input
            type="number"
            value={formData.seatCount}
            onChange={(e) => setFormData({ ...formData, seatCount: e.target.value })}
            placeholder="Nhập số chỗ ngồi"
            disabled={isLoading}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Ảnh *</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
            disabled={isLoading}
            required
          />
          {imageFile && (
            <div className="mt-2">
              <img
                src={URL.createObjectURL(imageFile)}
                alt="Preview"
                className="w-40 h-40 object-cover rounded shadow border"
              />
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Vị Trí *</label>
          <Select
            value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            disabled={isLoading}
            required
          >
            <option value="Góc trái">Góc trái</option>
            <option value="Gần cửa">Gần cửa</option>
            <option value="Giữa phòng">Giữa phòng</option>
          </Select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Mô Tả *</label>
          <Input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Nhập mô tả"
            disabled={isLoading}
            required
          />
        </div>
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Đang thêm...' : 'Lưu'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
            Hủy
          </Button>
        </div>
      </form>
    </div>
  );
};

export default TableManagement;