import React, { useState } from 'react';
import axios from 'axios';

const AddMenuItem: React.FC<{ onMenuUpdate: () => void }> = ({ onMenuUpdate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('beverage');
  const [subtype, setSubtype] = useState('');
  const [image, setImage] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('type', type);
    formData.append('subtype', subtype);
    if (image) formData.append('image', image);

    try {
      await axios.post('/api/admin/order/menu', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onMenuUpdate();
      setName('');
      setDescription('');
      setType('beverage');
      setSubtype('');
      setImage(null);
    } catch (error) {
      console.error('Error adding menu item:', error);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Thêm món mới</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên món"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả"
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          required
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          required
        >
          <option value="beverage">Đồ uống</option>
          <option value="food">Món ăn</option>
          <option value="topping">Topping</option>
        </select>
        <input
          type="text"
          value={subtype}
          onChange={(e) => setSubtype(e.target.value)}
          placeholder="Loại phụ"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          required
        />
        <input
          type="file"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
          required
        />
        <button
          type="submit"
          className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 transition-all"
        >
          + Thêm món
        </button>
      </form>
    </div>
  );
};

export default AddMenuItem;
