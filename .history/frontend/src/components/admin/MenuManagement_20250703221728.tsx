import React, { useState } from 'react';
import axios from 'axios';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'food' | 'topping';
  subtype: string;
}

const MenuManagement: React.FC<{ menuItems: MenuItem[]; onMenuUpdate: () => void }> = ({ menuItems, onMenuUpdate }) => {
  const [editItem, setEditItem] = useState<MenuItem | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa món này?')) {
      try {
        await axios.delete(`/api/admin/order/menu/${id}`);
        onMenuUpdate();
      } catch (error) {
        console.error('Error deleting menu item:', error);
      }
    }
  };

  const handleEdit = (item: MenuItem) => setEditItem(item);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editItem) {
      try {
        await axios.put(`/api/admin/order/menu/${editItem._id}`, editItem);
        setEditItem(null);
        onMenuUpdate();
      } catch (error) {
        console.error('Error updating menu item:', error);
      }
    }
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Quản lý món</h2>
      <div className="space-y-4">
        {menuItems.map((item) => (
          <div key={item._id} className="border p-4 rounded-md flex justify-between items-center">
            <div>
              <p>Tên: {item.name}</p>
              <p>Loại: {item.type} - {item.subtype}</p>
              <p>Mô tả: {item.description}</p>
              <p>Ảnh: {item.image}</p>
            </div>
            <div>
              <button
                onClick={() => handleEdit(item)}
                className="mr-2 px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Sửa
              </button>
              <button
                onClick={() => handleDelete(item._id!)}
                className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
      {editItem && (
        <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
          <input
            type="text"
            value={editItem.name}
            onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
            className="w-full px-3 py-2 border rounded"
            required
          />
          <input
            type="text"
            value={editItem.image}
            onChange={(e) => setEditItem({ ...editItem, image: e.target.value })}
            className="w-full px-3 py-2 border rounded"
            required
          />
          <textarea
            value={editItem.description}
            onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
            className="w-full px-3 py-2 border rounded"
            required
          />
          <select
            value={editItem.type}
            onChange={(e) => setEditItem({ ...editItem, type: e.target.value as 'beverage' | 'food' | 'topping' })}
            className="w-full px-3 py-2 border rounded"
            required
          >
            <option value="beverage">Đồ uống</option>
            <option value="food">Món ăn</option>
            <option value="topping">Topping</option>
          </select>
          <input
            type="text"
            value={editItem.subtype}
            onChange={(e) => setEditItem({ ...editItem, subtype: e.target.value })}
            className="w-full px-3 py-2 border rounded"
            required
          />
          <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">
            Lưu
          </button>
          <button
            type="button"
            onClick={() => setEditItem(null)}
            className="ml-2 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Hủy
          </button>
        </form>
      )}
    </div>
  );
};

export default MenuManagement;