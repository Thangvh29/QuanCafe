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
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Quản lý món</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <div
            key={item._id}
            className="border border-gray-200 rounded-xl shadow-sm p-4 bg-white hover:shadow-md transition-all"
          >
            <div className="flex flex-col items-center text-center">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-full border mb-3"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              )}
              <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-1">{item.name}</h3>
              <p className="text-sm text-gray-500 italic line-clamp-1">{item.type} - {item.subtype}</p>
              <p className="text-sm text-gray-700 mt-2 line-clamp-3 text-ellipsis overflow-hidden">{item.description}</p>
              <div className="mt-4 flex w-full space-x-2">
                <button
                  onClick={() => handleEdit(item)}
                  className="flex-1 px-3 py-1 text-sm rounded bg-blue-500 text-white hover:bg-blue-600"
                >
                  Sửa
                </button>
                <button
                  onClick={() => handleDelete(item._id!)}
                  className="flex-1 px-3 py-1 text-sm rounded bg-red-500 text-white hover:bg-red-600"
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative animate-fade-in">
            <button
              onClick={() => setEditItem(null)}
              className="absolute top-3 right-4 text-gray-500 hover:text-red-500 text-xl"
            >
              &times;
            </button>
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Chỉnh sửa món</h3>
            <form onSubmit={handleSaveEdit} className="space-y-4">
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
              {editItem.image && (
                <img
                  src={editItem.image}
                  alt="preview"
                  className="w-full h-40 object-cover rounded border"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              )}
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
              <div className="flex flex-col sm:flex-row gap-3 justify-end">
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
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuManagement;
