import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingForm from './BookingForm';
import BookingHistory from './BookingHistory';

interface SidebarBookingProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  bookings: Booking[];
  tables: Table[];
  onBookingUpdate: () => void;
}

const SidebarBooking: React.FC<SidebarBookingProps> = ({ activeTab, onTabChange, bookings, tables, onBookingUpdate }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const tabs = [
    { id: 'bookTable', label: 'Đặt bàn' },
    { id: 'bookingHistory', label: 'Lịch sử đặt bàn' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <div
        className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-gray-800 text-white transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="p-4">
          <h2 className="text-xl font-bold mb-4">Quản lý đặt bàn</h2>
          <nav>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setIsSidebarOpen(false);
                }}
                className={`block w-full text-left py-2 px-4 mb-2 rounded ${
                  activeTab === tab.id ? 'bg-blue-600' : 'hover:bg-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <div className="flex-1 p-4 md:p-6">
        <button
          className="md:hidden p-2 bg-gray-800 text-white rounded mb-4"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? 'Đóng' : 'Mở'} Menu
        </button>
        <AnimatePresence mode="wait">
          {activeTab === 'bookTable' && (
            <motion.div
              key="bookTable"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <BookingForm
                onSubmit={async (data) => {
                  await axios.post('/api/user/booking', data, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                  });
                  onBookingUpdate();
                }}
                onTablesUpdate={(tables) => tables}
              />
            </motion.div>
          )}
          {activeTab === 'bookingHistory' && (
            <motion.div
              key="bookingHistory"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <BookingHistory
                onCancel={async (id) => {
                  await axios.put(`/api/user/booking/${id}/cancel`, {}, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                  });
                  onBookingUpdate();
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SidebarBooking;