import React, { useState, useEffect } from 'react';
import axios from 'axios';
import type { Personnel } from '../../types/types';
import {
  Pencil, Trash2, ClipboardList, FileText, Plus, Eye,
} from 'lucide-react';

interface PersonnelListProps {
  personnels: Personnel[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddAttendance: (id: string) => void;
  onAddNote: (id: string) => void;
}

const PersonnelList: React.FC<PersonnelListProps> = ({
  personnels,
  onEdit,
  onDelete,
  onAddAttendance,
  onAddNote,
}) => {
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string | null>(null);
  const [attendanceModalOpen, setAttendanceModalOpen] = useState(false);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [history, setHistory] = useState<{
    attendance: any[];
    missingDates: string[];
    notes: any[];
  } | null>(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (selectedPersonnelId) {
      axios
        .get(`/api/admin/personnel/${selectedPersonnelId}/history`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        .then((res) => setHistory(res.data))
        .catch((err) => console.error('Error fetching history:', err));
    }
  }, [selectedPersonnelId, token]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">📋 Danh sách nhân viên</h2>
        <button
          onClick={() => onEdit('new')}
          className="flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700 transition"
        >
          <Plus className="w-4 h-4" />
          Thêm nhân viên
        </button>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full bg-white text-sm border border-gray-200">
          <thead className="bg-gray-100 text-gray-700 font-semibold">
            <tr>
              <th className="px-4 py-3">Tên</th>
              <th className="px-4 py-3">Ngày tuyển</th>
              <th className="px-4 py-3">Ca</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3">Lương</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {personnels.length > 0 ? (
              personnels.map((personnel) => (
                <tr key={personnel._id} className="border-t hover:bg-gray-50 transition">
                  <td className="px-4 py-3">{personnel.name}</td>
                  <td className="px-4 py-3">{new Date(personnel.hireDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 capitalize">{personnel.shift}</td>
                  <td className="px-4 py-3 capitalize">{personnel.role}</td>
                  <td className="px-4 py-3">
                    {personnel.salary ? `${personnel.salary.toLocaleString()} VND` : 'N/A'}
                  </td>
                  <td className="px-4 py-3">
                    {personnel.isActive ? '✅ Hoạt động' : '❌ Không hoạt động'}
                  </td>
                  <td className="px-4 py-3 space-y-1 text-center">
                    <div className="flex flex-wrap justify-center gap-2 text-sm">
                      <button onClick={() => onEdit(personnel._id)} className="text-blue-600 hover:text-blue-800 flex items-center gap-1">
                        <Pencil className="w-4 h-4" /> Sửa
                      </button>
                      <button onClick={() => onDelete(personnel._id)} className="text-red-600 hover:text-red-800 flex items-center gap-1">
                        <Trash2 className="w-4 h-4" /> Xóa
                      </button>
                      <button onClick={() => onAddAttendance(personnel._id)} className="text-green-600 hover:text-green-800 flex items-center gap-1">
                        <ClipboardList className="w-4 h-4" /> Chấm công
                      </button>
                      <button onClick={() => onAddNote(personnel._id)} className="text-purple-600 hover:text-purple-800 flex items-center gap-1">
                        <FileText className="w-4 h-4" /> Ghi chú
                      </button>
                      <button onClick={() => { setSelectedPersonnelId(personnel._id); setAttendanceModalOpen(true); }} className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                        <Eye className="w-4 h-4" /> Công
                      </button>
                      <button onClick={() => { setSelectedPersonnelId(personnel._id); setNoteModalOpen(true); }} className="text-teal-600 hover:text-teal-800 flex items-center gap-1">
                        <Eye className="w-4 h-4" /> Ghi chú
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center px-6 py-8 text-gray-500">
                  🙁 Không có nhân viên nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal chấm công */}
      {attendanceModalOpen && selectedPersonnelId && history && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4 text-amber-700">
              📅 Lịch sử chấm công – {personnels.find(p => p._id === selectedPersonnelId)?.name}
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className="font-semibold mb-1">✅ Ngày đã chấm công:</h3>
                <ul className="list-disc pl-5">
                  {history.attendance.map((att, i) => (
                    <li key={i}>
                      {new Date(att.date).toLocaleDateString()} – {att.status}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mt-4 mb-1">⚠️ Ngày chưa chấm công:</h3>
                <ul className="list-disc pl-5">
                  {history.missingDates.map((date, i) => (
                    <li key={i}>{date}</li>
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

      {/* Modal ghi chú */}
      {noteModalOpen && selectedPersonnelId && history && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4 text-purple-700">
              📝 Ghi chú – {personnels.find(p => p._id === selectedPersonnelId)?.name}
            </h2>
            <ul className="list-disc pl-5 text-sm">
              {history.notes.map((note, i) => (
                <li key={i}>
                  {new Date(note.date).toLocaleDateString()} – <strong>{note.type}:</strong> {note.description}
                </li>
              ))}
            </ul>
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
