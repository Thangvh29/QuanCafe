import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
}

interface MenuManagementProps {
  onMenuUpdate: () => void;
}

const MenuManagement: React.FC<MenuManagementProps> = ({ onMenuUpdate }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [newItem, setNewItem] = useState<MenuItem>({ name: '', image: '', description: '', type: 'food' });
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchMenu();
  }, [token]);

  const fetchMenu = async () => {
    try {
      const response = await axios.get('/api/admin/personnel/menu', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setMenuItems(response.data.items || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/personnel/menu', newItem, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setNewItem({ name: '', image: '', description: '', type: 'food' });
      fetchMenu();
      onMenuUpdate();
    } catch (error) {
      console.error('Error adding menu item:', error);
    }
  };

  const handleEditItem = (item: MenuItem) => {
    setEditItem(item);
  };

  const handleUpdateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem?._id) return;
    try {
      await axios.put(`/api/admin/personnel/menu/${editItem._id}`, editItem, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setEditItem(null);
      fetchMenu();
      onMenuUpdate();
    } catch (error) {
      console.error('Error updating menu item:', error);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (window.confirm('Bạn có chắc muốn xóa món này?')) {
      try {
        await axios.delete(`/api/admin/personnel/menu/${id}`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        fetchMenu();
        onMenuUpdate();
      } catch (error) {
        console.error('Error deleting menu item:', error);
      }
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Quản lý món</h2>
      <form onSubmit={editItem ? handleUpdateItem : handleAddItem} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên</label>
          <input
            type="text"
            value={editItem?.name || newItem.name}
            onChange={(e) => (editItem ? setEditItem({ ...editItem, name: e.target.value }) : setNewItem({ ...newItem, name: e.target.value }))}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Ảnh URL</label>
          <input
            type="text"
            value={editItem?.image || newItem.image}
            onChange={(e) => (editItem ? setEditItem({ ...editItem, image: e.target.value }) : setNewItem({ ...newItem, image: e.target.value }))}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Mô tả</label>
          <textarea
            value={editItem?.description || newItem.description}
            onChange={(e) => (editItem ? setEditItem({ ...editItem, description: e.target.value }) : setNewItem({ ...newItem, description: e.target.value }))}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Loại</label>
          <select
            value={editItem?.type || newItem.type}
            onChange={(e) => (editItem ? setEditItem({ ...editItem, type: e.target.value as 'beverage' | 'topping' | 'food' }) : setNewItem({ ...newItem, type: e.target.value as 'beverage' | 'topping' | 'food' }))}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          >
            <option value="food">Đồ ăn</option>
            <option value="beverage">Đồ uống</option>
            <option value="topping">Topping</option>
          </select>
        </div>
        <div className="flex space-x-2">
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
          >
            {editItem ? 'Cập nhật món' : 'Thêm món'}
          </button>
          {editItem && (
            <button
              type="button"
              onClick={() => setEditItem(null)}
              className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition"
            >
              Hủy
            </button>
          )}
        </div>
      </form>
      <div className="mt-4">
        <h3 className="text-md font-medium mb-2">Danh sách món</h3>
        <ul className="list-disc pl-5">
          {menuItems.map((item) => (
            <li key={item._id} className="text-sm">
              {item.name} - 
              <button onClick={() => handleEditItem(item)} className="text-blue-600 hover:underline ml-2">Sửa</button>
              <button onClick={() => handleDeleteItem(item._id!)} className="text-red-600 hover:underline ml-2">Xóa</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MenuManagement;