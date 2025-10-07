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

interface MenuManagementProps {
  menuItems: MenuItem[];
  onMenuUpdate: () => void;
}

const MenuManagement: React.FC<MenuManagementProps> = ({ menuItems, onMenuUpdate }) => {
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'beverage' | 'food' | 'topping'>('all');

  const token = localStorage.getItem('token');

  const handleDelete = async (id: string, itemName: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa món "${itemName}"?`)) return;
    
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.delete(`/api/admin/order/menu/${id}`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      
      setSuccess(`Đã xóa món "${itemName}" thành công!`);
      onMenuUpdate();
      
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error: any) {
      console.error('Error deleting menu item:', error);
      
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.status === 401) {
        setError('Bạn không có quyền thực hiện thao tác này');
      } else if (error.response?.status === 404) {
        setError('Không tìm thấy món để xóa');
      } else {
        setError('Có lỗi xảy ra khi xóa món. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (item: MenuItem) => {
    setEditItem({ ...item });
    setError('');
    setSuccess('');
  };

  const validateEditForm = () => {
    if (!editItem) return false;
    
    if (!editItem.name.trim()) {
      setError('Tên món không được để trống');
      return false;
    }
    
    if (!editItem.description.trim()) {
      setError('Mô tả không được để trống');
      return false;
    }
    
    if (!editItem.subtype.trim()) {
      setError('Loại phụ không được để trống');
      return false;
    }
    
    if (!editItem.image.trim()) {
      setError('URL ảnh không được để trống');
      return false;
    }
    
    // Basic URL validation
    try {
      new URL(editItem.image);
    } catch {
      setError('URL ảnh không hợp lệ');
      return false;
    }
    
    return true;
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEditForm()) return;
    
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      await axios.put(`/api/admin/order/menu/${editItem!._id}`, editItem, {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      
      setSuccess(`Cập nhật món "${editItem!.name}" thành công!`);
      setEditItem(null);
      onMenuUpdate();
      
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error: any) {
      console.error('Error updating menu item:', error);
      
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.status === 401) {
        setError('Bạn không có quyền thực hiện thao tác này');
      } else if (error.response?.status === 404) {
        setError('Không tìm thấy món để cập nhật');
      } else {
        setError('Có lỗi xảy ra khi cập nhật món. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditItem(null);
    setError('');
    setSuccess('');
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'beverage': return 'Đồ uống';
      case 'food': return 'Món ăn';
      case 'topping': return 'Topping';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'beverage': return 'bg-blue-100 text-blue-800';
      case 'food': return 'bg-green-100 text-green-800';
      case 'topping': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter and search logic
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.subtype.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || item.type === filterType;
    
    return matchesSearch && matchesType;
  });


  return (
    <div className="bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Quản lý món</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuItems.map((item) => (
          <div key={item._id} className="border border-gray-200 p-4 rounded-lg shadow-sm bg-white">
            <p className="font-semibold text-gray-800 mb-1">{item.name}</p>
            <p className="text-sm text-gray-500">{item.type} - {item.subtype}</p>
            <p className="text-sm text-gray-600 mt-1 mb-2">{item.description}</p>
            <p className="text-xs text-gray-400 break-all">{item.image}</p>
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