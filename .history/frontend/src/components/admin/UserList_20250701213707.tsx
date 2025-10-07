import React from 'react';
import type { User } from '../../types/types';
import { Plus, Pencil, Trash2 } from 'lucide-react';

interface UserListProps {
  users: User[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const UserList: React.FC<UserListProps> = ({ users, onEdit, onDelete }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">📋 Danh sách người dùng</h2>
        <button
          onClick={() => onEdit('new')}
          className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700 transition"
        >
          <Plus className="w-4 h-4" />
          Thêm người dùng
        </button>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white text-sm text-left border border-gray-200 rounded-lg">
          <thead className="bg-gray-100 text-gray-700 font-semibold">
            <tr>
              <th className="px-4 py-3">Tên</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3">Quyền</th>
              <th className="px-4 py-3">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr
                  key={user._id}
                  className="border-t hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-4 py-3">{user.name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{user.phone || 'N/A'}</td>
                  <td className="px-4 py-3 capitalize">{user.role}</td>
                  <td className="px-4 py-3 flex items-center gap-3 text-sm">
                    <button
                      onClick={() => onEdit(user._id)}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
                    >
                      <Pencil className="w-4 h-4" />
                      Sửa
                    </button>
                    <button
                      onClick={() => onDelete(user._id)}
                      className="flex items-center gap-1 text-red-600 hover:text-red-800 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center px-6 py-8 text-gray-500">
                  <div className="flex flex-col items-center space-y-2">
                    <span>🙁 Không có người dùng nào</span>
                    <button
                      onClick={() => onEdit('new')}
                      className="flex items-center gap-1 text-amber-600 hover:text-amber-700"
                    >
                      <Plus className="w-4 h-4" />
                      Thêm người dùng đầu tiên
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserList;
