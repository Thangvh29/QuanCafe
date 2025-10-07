import React, { useState } from 'react';
import axios from 'axios';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'food' | 'topping';
  subtype: string;
  price: number;
}

const MenuManagement: React.FC<{
  menuItems: MenuItem[];
  onMenuUpdate: () => void;
}> = ({ menuItems, onMenuUpdate }) => {
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [search, setSearch] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa món này?')) {
      try {
        await axios.delete(`http://localhost:5000/api/admin/order/menu/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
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
        const normalizedSubtype = editItem.subtype.trim().toLowerCase();
        const formData = new FormData();
        formData.append('name', editItem.name);
        formData.append('description', editItem.description);
        formData.append('type', editItem.type);
        formData.append('subtype', normalizedSubtype);
        formData.append('price', editItem.price.toString());
        if (imageFile) {
          formData.append('image', imageFile);
        } else {
          formData.append('image', editItem.image);
        }

        // Debug: Log FormData entries
        for (const pair of formData.entries()) {
          console.log(`${pair[0]}: ${pair[1]}`);
        }

        await axios.put(
          `http://localhost:5000/api/admin/order/menu/${editItem._id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
              'Content-Type': 'multipart/form-data',
            },
            withCredentials: true,
          }
        );
        setEditItem(null);
        setImageFile(null);
        onMenuUpdate();
      } catch (error) {
        console.error('Error updating menu item:', error);
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImageFile(file);
  };

  const grouped = menuItems
    .filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))
    .reduce((acc: Record<string, Record<string, MenuItem[]>>, item) => {
      const type = item.type || 'Khác';
      const subtype = (item.subtype || 'Khác').trim().toLowerCase(); // Normalize subtype
      if (!acc[type]) acc[type] = {};
      if (!acc[type][subtype]) acc[type][subtype] = [];
      acc[type][subtype].push(item);
      return acc;
    }, {});

  return (
    <div className="relative">
      <div className="mb-4">
        <input
          type="text"
          placeholder="Tìm theo tên món..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {Object.entries(grouped).map(([type, subtypes]) => (
        <div key={type} className="mb-8">
          <h2 className="text-2xl font-bold text-amber-700 mb-4">
            {type.toUpperCase()}
          </h2>
          {Object.entries(subtypes).map(([subtype, items]) => (
            <div key={subtype} className="mb-6">
              <h3 className="text-lg font-semibold text-amber-500 mb-3">{subtype}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-[repeat(5,1fr)] gap-4">
                {items.map((item) => (
                  <div
                    key={item._id}
                    className="border border-gray-200 p-4 rounded-lg shadow-sm bg-white"
                  >
                    <p className="font-semibold text-gray-800 mb-1">{item.name}</p>
                    <img
                      src={`http://localhost:5000${item.image}`}
                      alt={item.name}
                      className="w-full h-32 object-cover rounded mb-2"
                    />
                    <p className="text-sm text-gray-500">
                      {item.type} - {item.subtype}
                    </p>
                    <p className="text-sm text-gray-600">Giá: {item.price}đ</p>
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
            </div>
          ))}
        </div>
      ))}

      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-white p-6 rounded-xl shadow-xl space-y-4"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-2">Chỉnh sửa món</h3>
            <input
              type="text"
              value={editItem.name}
              onChange={(e) =>
                setEditItem({ ...editItem, name: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="Tên món"
              required
            />
            <input
              type="number"
              value={editItem.price}
              onChange={(e) =>
                setEditItem({ ...editItem, price: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="Giá (VND)"
              required
              min="0"
            />
            <div>
              <label className="block text-sm font-medium mb-1">Hình ảnh</label>
              <input
                type="file"
                onChange={handleImageChange}
                accept="image/*"
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
              />
              {imageFile ? (
                <img
                  src={URL.createObjectURL(imageFile)}
                  alt="Preview"
                  className="w-40 h-40 object-cover rounded shadow border mt-2"
                />
              ) : (
                <img
                  src={`http://localhost:5000${editItem.image}`}
                  alt="Current"
                  className="w-40 h-40 object-cover rounded shadow border mt-2"
                />
              )}
            </div>
            <textarea
              value={editItem.description}
              onChange={(e) =>
                setEditItem({ ...editItem, description: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              rows={3}
              placeholder="Mô tả"
              required
            />
            <select
              value={editItem.type}
              onChange={(e) =>
                setEditItem({
                  ...editItem,
                  type: e.target.value as 'beverage' | 'food' | 'topping',
                })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              required
            >
              <option value="beverage">Đồ uống</option>
              <option value="food">Món ăn</option>
              <option value="topping">Topping</option>
            </select>
            <input
              type="text"
              value={editItem.subtype}
              onChange={(e) =>
                setEditItem({ ...editItem, subtype: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="Loại phụ"
              required
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditItem(null);
                  setImageFile(null);
                }}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MenuManagement;