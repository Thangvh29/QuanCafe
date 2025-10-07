import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingForm from './BookingForm';
import BookingHistory from './BookingHistory';
import { FaCalendarAlt, FaHistory, FaBars } from 'react-icons/fa';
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

const SidebarBooking: React.FC<SidebarBookingProps> = ({ activeTab, onTabChange, bookings, tables, onBookingUpdate }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const tabs = [
    { id: 'bookTable', label: 'Đặt bàn', icon: <FaCalendarAlt className="inline-block mr-2" /> },
    { id: 'bookingHistory', label: 'Lịch sử đặt bàn', icon: <FaHistory className="inline-block mr-2" /> },
  ];

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-100">
      {/* Sidebar */}
      <div
        className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-gray-800 text-white transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="p-4">
          <h2 className="text-xl font-bold mb-6 text-white">Quản lý đặt bàn</h2>
          <nav>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`block w-full text-left py-3 px-4 mb-2 rounded-lg transition-colors duration-200 ${
                  activeTab === tab.id ? 'bg-blue-600 text-white' : 'text-gray-200 hover:bg-gray-700'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-6">
        {/* Toggle Button for Mobile */}
        <button
          className="md:hidden p-3 bg-gray-800 text-white rounded-lg mb-4 flex items-center gap-2"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          <FaBars />
          {isSidebarOpen ? 'Đóng' : 'Mở'} Menu
        </button>

        {/* Tab Content */}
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
                  try {
                    await axios.post('/api/user/booking', data, {
                      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                    });
                    onBookingUpdate();
                  } catch (err: any) {
                    console.error('Error creating booking:', err);
                    throw err;
                  }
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
                  try {
                    await axios.put(`/api/user/booking/${id}/cancel`, {}, {
                      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                    });
                    onBookingUpdate();
                  } catch (err: any) {
                    console.error('Error cancelling booking:', err);
                    throw err;
                  }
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