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
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Thêm món mới</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên món"
          className="w-full px-3 py-2 border rounded"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả"
          className="w-full px-3 py-2 border rounded"
          required
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full px-3 py-2 border rounded"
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
          className="w-full px-3 py-2 border rounded"
          required
        />
        <input
          type="file"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
          className="w-full px-3 py-2 border rounded"
          required
        />
        <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          Thêm món
        </button>
      </form>
    </div>
  );
};

export default AddMenuItem;