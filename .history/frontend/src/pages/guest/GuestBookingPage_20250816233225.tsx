import React, { useState } from 'react';
import GuestSidebarBooking from '../../components/guest/GuestSidebarBooking';
import type { Table } from '../../types/types';

const GuestBookingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('bookTable');
  const [tables, setTables] = useState<Table[]>([]); // Để update tables nếu cần hiển thị map hoặc list

  return (
    <div className="min-h-screen bg-gray-50">
      <GuestSidebarBooking
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onTablesUpdate={setTables}
      />
      {/* Nếu cần hiển thị map tables ở đây, dùng {tables} */}
    </div>
  );
};

export default GuestBookingPage;