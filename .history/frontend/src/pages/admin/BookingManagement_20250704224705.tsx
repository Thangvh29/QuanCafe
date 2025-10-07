import React, { useState } from 'react';
import AdminSidebarBooking from '../../components/admin/AdminSidebarBooking';
import BookingList from '../../components/admin/BookingList';
import CreateBookingForm from '../../components/admin/CreateBookingForm';

const BookingManagement: React.FC = () => {
  const [view, setView] = useState<'list' | 'history' | 'create'>('list');

  const handleShowList = () => setView('list');
  const handleShowHistory = () => setView('history');
  const handleShowCreate = () => setView('create');

  const handleAction = () => {
    // Callback để làm mới danh sách sau khi hành động
    if (view === 'list' || view === 'history') setView(view); // Trigger re-render
  };

  return (
    <div className="flex">
      <AdminSidebarBooking
        onShowList={handleShowList}
        onShowHistory={handleShowHistory}
        onShowCreate={handleShowCreate}
      />
      <div className="ml-64 w-full p-6">
        <h2 className="text-2xl font-bold mb-6">Quản Lý Đặt Chỗ</h2>
        {view === 'list' && <BookingList isHistory={false} onAction={handleAction} />}
        {view === 'history' && <BookingList isHistory={true} onAction={handleAction} />}
        {view === 'create' && <CreateBookingForm onSubmitSuccess={handleAction} />}
      </div>
    </div>
  );
};

export default BookingManagement;