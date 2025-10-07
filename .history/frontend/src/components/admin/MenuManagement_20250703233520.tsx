import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { Input, Textarea, Select, Button, Spinner } from '../CommonComponents';

interface MenuItem {
  _id?: string;
  name: string;
  image: string | File;
  description: string;
  type: 'beverage' | 'food' | 'topping';
  subtype: string;
}

const MenuManagement: React.FC<{ menuItems: MenuItem[]; onMenuUpdate: () => void }> = ({ menuItems, onMenuUpdate }) => {
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc muốn xóa món này?')) {
      setIsLoading(true);
      try {
        await axios.delete(`/api/admin/order/menu/${id}`);
        toast.success('Xóa món thành công!');
        onMenuUpdate();
      } catch (error) {
        toast.error('Lỗi khi xóa món. Vui lòng thử lại.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleEdit = (item: MenuItem) => setEditItem(item);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    setIsLoading(true);

    const formData = new FormData();
    formData.append('name', editItem.name.trim());
    formData.append('description', editItem.description.trim());
    formData.append('type', editItem.type);
    formData.append('subtype', editItem.subtype.trim());
    if (editItem.image instanceof File) {
      formData.append('image', editItem.image);
    } else {
      formData.append('image', editItem.image);
    }

    try {
      await axios.put(`/api/admin/order/menu/${editItem._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Cập nhật món thành công!');
      setEditItem(null);
      onMenuUpdate();
    } catch (error) {
      toast.error('Lỗi khi cập nhật món. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const paginatedItems = menuItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="relative bg-white shadow-lg rounded-xl p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Quản lý món</h2>

      {isLoading && <Spinner className="absolute inset-0 m-auto" />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedItems.map((item) => (
          <div key={item._id} className="border border-gray-200 rounded-xl shadow-sm p-4 bg-white hover:shadow-md transition-all">
            <div className="flex flex-col items-center text-center">
              {item.image && (
                <img
                  src={typeof item.image === 'string' ? item.image : URL.createObjectURL(item.image)}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-full border mb-3"
                  onError={(e) => (e.currentTarget.src = '/placeholder.png')}
                />
              )}
              <h3 className="font-semibold text-gray-900 text-lg mb-1">{item.name}</h3>
              <p className="text-sm text-gray-500 italic">{item.type} - {item.subtype}</p>
              <p className="text-sm text-gray-700 mt-2 line-clamp-3">{item.description}</p>
              <div className="mt-4 flex w-full space-x-2">
                <Button onClick={() => handleEdit(item)}>Sửa</Button>
                <Button variant="danger" onClick={() => handleDelete(item._id!)}>
                  Xóa
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center gap-2 mt-4">
        <Button
          variant="secondary"
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
        >
          Trước
        </Button>
        <Button
          variant="secondary"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage * itemsPerPage >= menuItems.length}
        >
          Sau
        </Button>
      </div>

      {editItem && (
        <motion.div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setEditItem(null)}
        >
          <motion.div
            className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md relative"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <button
              onClick={() => setEditItem(null)}
              className="absolute top-3 right-4 text-gray-500 hover:text-red-500 text-xl"
            >
              &times;
            </button>
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Chỉnh sửa món</h3>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <Input
                type="text"
                value={editItem.name}
                onChange={(e) => setEditItem({ ...editItem, name: e.target.value })}
                placeholder="Tên món"
                required
              />
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setEditItem({ ...editItem, image: file });
                }}
                accept="image/*"
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700"
              />
              {editItem.image && (
                <img
                  src={typeof editItem.image === 'string' ? editItem.image : URL.createObjectURL(editItem.image)}
                  alt="preview"
                  className="w-full h-40 object-cover rounded border"
                  onError={(e) => (e.currentTarget.src = '/placeholder.png')}
                />
              )}
              <Textarea
                value={editItem.description}
                onChange={(e) => setEditItem({ ...editItem, description: e.target.value })}
                placeholder="Mô tả"
                rows={3}
                required
              />
              <Select
                value={editItem.type}
                onChange={(e) => setEditItem({ ...editItem, type: e.target.value as 'beverage' | 'food' | 'topping' })}
                required
              >
                <option value="beverage">Đồ uống</option>
                <option value="food">Món ăn</option>
                <option value="topping">Topping</option>
              </Select>
              <Input
                type="text"
                value={editItem.subtype}
                onChange={(e) => setEditItem({ ...editItem, subtype: e.target.value })}
                placeholder="Loại phụ"
                required
              />
              <div className="flex space-x-2">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Đang lưu...' : 'Lưu'}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setEditItem(null)}>
                  Hủy
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default MenuManagement;