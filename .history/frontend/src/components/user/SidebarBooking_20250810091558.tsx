import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingForm from './BookingForm';
import BookingHistory from './BookingHistory';
import axios from 'axios';

interface Booking {
  _id?: string;
  tableId: { _id: string; tableNumber: number; seatCount: number; status: string };
  seatCount: number;
  numberOfPeople: number;
  bookingDateTime: string;
  arrivalTime: string | null;
  customerName: string;
  phoneNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status: 'available' | 'booked' | 'occupied';
}

interface SidebarBookingProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  bookings: Booking[];
  tables: Table[];
  onBookingUpdate: () => void;
}

const SidebarBooking: React.FC<SidebarBookingProps> = ({
  activeTab,
  onTabChange,
  bookings,
  tables,
  onBookingUpdate
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const tabs = [
    { id: 'bookTable', label: 'Đặt bàn', icon: '📅' },
    { id: 'bookingHistory', label: 'Lịch sử đặt bàn', icon: '🕘' }
  ];

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      {/* Nút mở sidebar cho mobile */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed z-50 bottom-4 left-4 bg-amber-600 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md md:hidden"
        title="Mở menu"
      >
        {isSidebarOpen ? '✖' : '☰'}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100vh-64px)] w-64 bg-white shadow-md z-40 transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:static md:translate-x-0 md:block`}
      >
        <nav className="py-6 space-y-2 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`block w-full text-left px-4 py-2 rounded-lg transition-all font-medium text-sm ${
                activeTab === tab.id
                  ? 'bg-amber-100 text-amber-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Nội dung chính */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'bookTable' && (
            <motion.div
              key="bookTable"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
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
              transition={{ duration: 0.3, ease: 'easeOut' }}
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
      </main>
    </div>
  );
};

export default SidebarBooking;
