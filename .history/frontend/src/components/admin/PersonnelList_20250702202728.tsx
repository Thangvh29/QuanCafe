import React from 'react';
import type { Personnel } from '../../types/types';

interface PersonnelListProps {
  personnels: Personnel[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddAttendance: (id: string) => void;
  onAddNote: (id: string) => void;
}

const PersonnelList: React.FC<PersonnelListProps> = ({ personnels, onEdit, onDelete, onAddAttendance, onAddNote }) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Danh sách nhân viên</h2>
        <button
          onClick={() => onEdit('new')}
          className="bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700 transition"
        >
          + Thêm nhân viên
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 text-left text-gray-700">
            <tr>
              <th className="px-4 py-2">Tên</th>
              <th className="px-4 py-2">Ngày tuyển</th>
              <th className="px-4 py-2">Ca làm</th>
              <th className="px-4 py-2">Vai trò</th>
              <th className="px-4 py-2">Lương</th>
              <th className="px-4 py-2">Trạng thái</th>
              <th className="px-4 py-2">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {personnels.length > 0 ? (
              personnels.map((personnel) => (
                <tr key={personnel._id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{personnel.name}</td>
                  <td className="px-4 py-2">{new Date(personnel.hireDate).toLocaleDateString()}</td>
                  <td className="px-4 py-2">{personnel.shift}</td>
                  <td className="px-4 py-2 capitalize">{personnel.role}</td>
                  <td className="px-4 py-2">{personnel.salary ? `${personnel.salary.toLocaleString()} VND` : 'N/A'}</td>
                  <td className="px-4 py-2">{personnel.isActive ? 'Hoạt động' : 'Không hoạt động'}</td>
                  <td className="px-4 py-2 space-x-2">
                    <button onClick={() => onEdit(personnel._id)} className="text-blue-600 hover:underline">Sửa</button>
                    <button onClick={() => onDelete(personnel._id)} className="text-red-600 hover:underline">Xóa</button>
                    <button onClick={() => onAddAttendance(personnel._id)} className="text-green-600 hover:underline">Chấm công</button>
                    <button onClick={() => onAddNote(personnel._id)} className="text-purple-600 hover:underline">Ghi chú</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center px-4 py-6 text-gray-500">
                  Không có nhân viên
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PersonnelList;