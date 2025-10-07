import React from 'react';

interface AdminSidebarBookingProps {
  onShowList: () => void;
  onShowHistory: () => void;
  onShowCreate: () => void;
}

const AdminSidebarBooking: React.FC<AdminSidebarBookingProps> = ({ onShowList, onShowHistory, onShowCreate }) => {
  return (
    <div className="bg-gray-800 text-white w-64 space-y-6 py-7 px-2 h-screen fixed">
      <h2 className="text-2xl font-bold text-center">Admin</h2>
      <nav>
        <button
          onClick={onShowList}
          className="block py-2.5 px-4 rounded hover:bg-gray-700 w-full text-left"
        >
          Danh Sách Đặt Chỗ
        </button>
        <button
          onClick={onShowHistory}
          className="block py-2.5 px-4 rounded hover:bg-gray-700 w-full text-left"
        >
          Lịch Sử Đặt Chỗ
        </button>
        <button
          onClick={onShowCreate}
          className="block py-2.5 px-4 rounded hover:bg-gray-700 w-full text-left"
        >
          Thêm Đặt Chỗ
        </button>
      </nav>
    </div>
  );
};

export default AdminSidebarBooking;