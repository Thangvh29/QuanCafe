import React, { useState } from 'react';
import axios from 'axios';

interface AddMenuItemProps {
  onMenuUpdate: () => void;
}

const AddMenuItem: React.FC<AddMenuItemProps> = ({ onMenuUpdate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'beverage' | 'food' | 'topping'>('beverage');
  const [subtype, setSubtype] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = localStorage.getItem('token');

  const resetForm = () => {
    setName('');
    setDescription('');
    setType('beverage');
    setSubtype('');
    setImage(null);
    setError('');
    setSuccess('');

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const validateForm = () => {
    if (!name.trim()) return setError('Tên món không được để trống'), false;
    if (!description.trim()) return setError('Mô tả không được để trống'), false;
    if (!subtype.trim()) return setError('Loại phụ không được để trống'), false;
    if (!image) return setError('Vui lòng chọn hình ảnh'), false;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(image.type)) return setError('Chỉ chấp nhận file ảnh JPEG/PNG/GIF/WebP'), false;
    if (image.size > 5 * 1024 * 1024) return setError('Ảnh vượt quá 5MB'), false;
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('type', type);
    formData.append('subtype', subtype.trim());
    if (image) formData.append('image', image);

    try {
      await axios.post('/api/admin/order/menu', formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      setSuccess('Thêm món thành công!');
      resetForm();
      onMenuUpdate();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      console.error('Error adding menu item:', error);
      setError(error.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImage(file);
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Thêm món mới</h2>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">{error}</div>}
      {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg">{success}</div>}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-1">Tên món *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nhập tên món"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Loại phụ *</label>
          <input
            type="text"
            value={subtype}
            onChange={(e) => setSubtype(e.target.value)}
            placeholder="Ví dụ: Cà phê, Trà..."
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            disabled={isLoading}
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Mô tả *</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nhập mô tả món"
            rows={3}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Loại món *</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'beverage' | 'food' | 'topping')}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            disabled={isLoading}
          >
            <option value="beverage">Đồ uống</option>
            <option value="food">Món ăn</option>
            <option value="topping">Topping</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Hình ảnh *</label>
          <input
            type="file"
            onChange={handleImageChange}
            accept="image/*"
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
            disabled={isLoading}
          />
          {image && (
            <div className="mt-2">
              <img
                src={URL.createObjectURL(image)}
                alt="Xem trước"
                className="w-40 h-40 object-cover rounded shadow border"
              />
            </div>
          )}
        </div>

        <div className="md:col-span-2 flex gap-3 justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
          >
            {isLoading ? 'Đang thêm...' : '+ Thêm món'}
          </button>
          <button
            type="button"
            onClick={resetForm}
            disabled={isLoading}
            className="px-6 py-2 bg-gray-500 text-white rounded-lg font-semibold hover:bg-gray-600 disabled:opacity-50"
          >
            Làm mới
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMenuItem;
