import React, { useState } from 'react';
import axios from 'axios';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: string;
  subtype: string;
}

interface MenuManagementProps {
  onMenuUpdate: () => void;
}

const MenuManagement: React.FC<MenuManagementProps> = ({ onMenuUpdate }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('beverage');
  const [subtype, setSubtype] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const token = localStorage.getItem('token');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || !type || !subtype || !image) return;

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('type', type);
    formData.append('subtype', subtype);
    formData.append('image', image);

    try {
      const response = await axios.post('/api/admin/order/menu', formData, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } : {},
      });
      setMenuItems([...menuItems, response.data.item]);
      setName('');
      setDescription('');
      setSubtype('');
      setImage(null);
      onMenuUpdate();
    } catch (error) {
      console.error('Error adding menu item:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/admin/order/menu/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(menuItems.filter(item => item._id !== id));
      onMenuUpdate();
    } catch (error) {
      console.error('Error deleting menu item:', error);
    }
  };

  const handleEdit = (item: MenuItem) => {
    // Logic edit (cập nhật state và gọi API PUT)
    setName(item.name);
    setDescription(item.description);
    setType(item.type);
    setSubtype(item.subtype);
    setImage(null); // Cần thêm input để chọn ảnh mới nếu muốn thay đổi
    // Gọi API PUT để cập nhật (tương tự handleSubmit với method PUT)
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Thêm món mới</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên món</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Mô tả</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Loại</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          >
            <option value="beverage">Đồ uống</option>
            <option value="topping">Topping</option>
            <option value="food">Đồ ăn</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Mục con</label>
          <input
            type="text"
            value={subtype}
            onChange={(e) => setSubtype(e.target.value)}
            placeholder="Ví dụ: nước ép, trà sữa, cà phê"
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Ảnh</label>
          <input
            type="file"
            onChange={handleImageChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 px-4 bg-amber-600 text-white rounded-md hover:bg-amber-700"
        >
          Thêm món
        </button>
      </form>

      <h2 className="text-lg font-medium mt-6 mb-4">Danh sách món</h2>
      <div className="overflow-x-auto whitespace-nowrap pb-4">
        {menuItems.map((item) => (
          <div key={item._id} className="inline-block w-64 p-2 bg-gray-50 rounded-lg mr-4">
            <img src={item.image} alt={item.name} className="w-full h-32 object-cover rounded-md" />
            <h3 className="text-sm font-medium mt-2">{item.name}</h3>
            <p className="text-xs text-gray-500">{item.type} - {item.subtype}</p>
            <div className="mt-2 space-x-2">
              <button
                onClick={() => handleEdit(item)}
                className="text-blue-600 hover:underline text-xs"
              >
                Sửa
              </button>
              <button
                onClick={() => handleDelete(item._id!)}
                className="text-red-600 hover:underline text-xs"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuManagement;