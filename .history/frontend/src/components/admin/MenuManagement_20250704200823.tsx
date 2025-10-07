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
    <div className="bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Quản lý món</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuItems.map((item) => (
          console.log('Image URL:', `http://localhost:5000${item.image}`);
          <div key={item._id} className="border border-gray-200 p-4 rounded-lg shadow-sm bg-white">
            <p className="font-semibold text-gray-800 mb-1">{item.name}</p>
            <img
              src={`http://localhost:5000${item.image}`} // Ghép base URL
              alt={item.name}
              className="w-full h-32 object-cover rounded mb-2"
            />
            <p className="text-sm text-gray-500">{item.type} - {item.subtype}</p>
            <p className="text-sm text-gray-600 mt-1 mb-2">{item.description}</p>
            <div className="mt-3 flex space-x-2">
              <button
                onClick={() => handleEdit(item)}
                className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
              >
                Sửa
              </button>
              <button
                onClick={() => handleDelete(item._id!)}
                className="flex-1 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>

      {editItem && (
        <form onSubmit={handleSaveEdit} className="mt-8 space-y-4 bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Chỉnh sửa món</h3>
          <input
            type="text"
            value={editItem.name}
            onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="Tên món"
            required
          />
          <input
            type="text"
            value={editItem.image}
            onChange={(e) => setEditItem({ ...editItem, image: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="URL ảnh"
            required
          />
          <textarea
            value={editItem.description}
            onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            rows={3}
            placeholder="Mô tả"
            required
          />
          <select
            value={editItem.type}
            onChange={(e) => setEditItem({ ...editItem, type: e.target.value as 'beverage' | 'food' | 'topping' })}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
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
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            placeholder="Loại phụ"
            required
          />
          <div className="flex space-x-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Lưu
            </button>
            <button
              type="button"
              onClick={() => setEditItem(null)}
              className="flex-1 px-4 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500"
            >
              Hủy
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default MenuManagement;