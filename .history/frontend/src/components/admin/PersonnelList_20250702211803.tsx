import React, { useState, useEffect } from 'react';
import axios from 'axios';
import type { Personnel } from '../../types/types';

interface PersonnelListProps {
  personnels: Personnel[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddAttendance: (id: string) => void;
  onAddNote: (id: string) => void;
}

const PersonnelList: React.FC<PersonnelListProps> = ({ personnels, onEdit, onDelete, onAddAttendance, onAddNote }) => {
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string | null>(null);
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [history, setHistory] = useState<{ attendance: any[]; missingDates: string[]; notes: any[] } | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (selectedPersonnelId) {
      axios.get(`/api/admin/personnel/${selectedPersonnelId}/history`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }).then(response => {
        setHistory(response.data);
      }).catch(error => {
        console.error('Error fetching history:', error);
      });
    }
  }, [selectedPersonnelId, token]);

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
                    <button onClick={() => { setSelectedPersonnelId(personnel._id); setAttendanceModalOpen(true); }} className="text-indigo-600 hover:underline">Xem lịch chấm công</button>
                    <button onClick={() => { setSelectedPersonnelId(personnel._id); setNoteModalOpen(true); }} className="text-teal-600 hover:underline">Xem ghi chú</button>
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

      {/* Modal cho lịch sử chấm công */}
      {attendanceModalOpen && selectedPersonnelId && history && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-2xl w-full overflow-y-auto max-h-[80vh]">
            <h2 className="text-lg font-semibold mb-4">Lịch sử chấm công: {personnels.find(p => p._id === selectedPersonnelId)?.name}</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-md font-medium mb-2">Ngày đã chấm công</h3>
                <ul className="list-disc pl-5">
                  {history.attendance.map((att: any, index: number) => (
                    <li key={index} className="text-sm">
                      {new Date(att.date).toLocaleDateString()} - {att.status}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-md font-medium mt-2 mb-2">Ngày chưa chấm công</h3>
                <ul className="list-disc pl-5">
                  {history.missingDates.map((date: string, index: number) => (
                    <li key={index} className="text-sm">
                      {date}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setAttendanceModalOpen(false)}
                className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal cho ghi chú */}
      {noteModalOpen && selectedPersonnelId && history && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-2xl w-full overflow-y-auto max-h-[80vh]">
            <h2 className="text-lg font-semibold mb-4">Ghi chú: {personnels.find(p => p._id === selectedPersonnelId)?.name}</h2>
            <div>
              <ul className="list-disc pl-5">
                {history.notes.map((note: any, index: number) => (
                  <li key={index} className="text-sm">
                    {new Date(note.date).toLocaleDateString()} - {note.type}: {note.description}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setNoteModalOpen(false)}
                className="px-4 py-2 rounded bg-gray-100 hover:bg-gray-200"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonnelList;