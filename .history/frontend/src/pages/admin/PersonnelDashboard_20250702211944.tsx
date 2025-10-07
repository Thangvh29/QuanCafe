import React, { useState, useEffect } from 'react';
import axios, { AxiosError } from 'axios';
import PersonnelList from '../../components/admin/PersonnelList';
import PersonnelForm from '../../components/admin/PersonnelForm';
import AttendanceModal from '../../components/admin/AttendanceModal';
import NoteModal from '../../components/admin/NoteModal';
import type { Personnel } from '../../types/types';
import toast from 'react-hot-toast';

const PersonnelDashboard: React.FC = () => {
  const [personnels, setPersonnels] = useState<Personnel[]>([]);
  const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState<string | null>(null);
  const [showNoteModal, setShowNoteModal] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPersonnels();
  }, []);

  const fetchPersonnels = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/personnel', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setPersonnels(response.data.personnels || []);
    } catch (error) {
      toast.error('Không thể tải danh sách nhân viên');
      console.error('Error fetching personnels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (id: string) => {
    if (id === 'new') {
      setIsCreating(true);
      setSelectedPersonnel(null);
    } else {
      setIsCreating(false);
      const personnel = personnels.find((p) => p._id === id);
      setSelectedPersonnel(personnel || null);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc muốn xóa nhân viên này?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/admin/personnel/${id}`, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast.success('Xóa nhân viên thành công');
        fetchPersonnels();
      } catch (error) {
        toast.error('Xóa thất bại');
        console.error('Error deleting personnel:', error);
      }
    }
  };

  const handleSubmit = async (data: { name: string; hireDate: Date; shift: string; role: string; salary?: number; isActive: boolean }) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (selectedPersonnel?._id && !isCreating) {
        await axios.put(`/api/admin/personnel/${selectedPersonnel._id}`, data, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast.success('Cập nhật nhân viên thành công');
      } else {
        await axios.post('/api/admin/personnel', data, {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        toast.success('Thêm nhân viên thành công');
      }
      setSelectedPersonnel(null);
      setIsCreating(false);
      fetchPersonnels();
    } catch (error) {
      const err = error as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message || 'Lỗi khi gửi dữ liệu');
      console.error('Error submitting personnel:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAttendance = async (id: string, data: { date: Date; status: string }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/admin/personnel/${id}/attendance`, data, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Chấm công thành công');
      fetchPersonnels();
      setShowAttendanceModal(null);
    } catch (error) {
      toast.error('Chấm công thất bại');
      console.error('Error adding attendance:', error);
    }
  };

  const handleAddNote = async (id: string, data: { type: string; description: string }) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/admin/personnel/${id}/notes`, data, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      toast.success('Thêm ghi chú thành công');
      fetchPersonnels();
      setShowNoteModal(null);
    } catch (error) {
      toast.error('Thêm ghi chú thất bại');
      console.error('Error adding note:', error);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-amber-700 border-b pb-4">👩‍🍳 Quản lý nhân viên</h1>
      <div className="bg-white shadow-lg rounded-lg p-6">
        {loading ? (
          <p className="text-gray-500 animate-pulse">⏳ Đang tải dữ liệu...</p>
        ) : selectedPersonnel || isCreating ? (
          <PersonnelForm
            personnel={selectedPersonnel}
            onSubmit={handleSubmit}
            onCancel={() => {
              setSelectedPersonnel(null);
              setIsCreating(false);
            }}
          />
        ) : (
          <PersonnelList
            personnels={personnels}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddAttendance={(id) => setShowAttendanceModal(id)}
            onAddNote={(id) => setShowNoteModal(id)}
          />
        )}
      </div>
  
      {/* Attendance Modal */}
      {showAttendanceModal && (
        <AttendanceModal
          personnelId={showAttendanceModal}
          onSubmit={handleAddAttendance}
          onCancel={() => setShowAttendanceModal(null)}
        />
      )}
  
      {/* Note Modal */}
      {showNoteModal && (
        <NoteModal
          personnelId={showNoteModal}
          onSubmit={handleAddNote}
          onCancel={() => setShowNoteModal(null)}
        />
      )}
    </div>
  );
  
};

export default PersonnelDashboard;