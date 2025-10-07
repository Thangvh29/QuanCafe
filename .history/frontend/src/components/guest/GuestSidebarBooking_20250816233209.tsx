import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, XCircle } from 'lucide-react'; // Icon cho cancel
import GuestBookingForm from './GuestBookingForm';
import GuestCancelForm from './GuestCancelForm';
import axios from 'axios';
import type { Table } from '../../types/types';

interface GuestSidebarBookingProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onTablesUpdate: (tables: Table[]) => void;
}

const GuestSidebarBooking: React.FC<GuestSidebarBookingProps> = ({
  activeTab,
  onTabChange,
  onTablesUpdate,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const tabs = [
    { id: 'bookTable', label: 'Đặt bàn', icon: <Calendar className="w-4 h-4" /> },
    { id: 'cancelBooking', label: 'Hủy đặt bàn', icon: <XCircle className="w-4 h-4" /> },
  ];

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleBookingSubmit = async (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    endBookingDateTime: string;
    customerName: string;
    phoneNumber: string;
  }) => {
    try {
      const response = await axios.post('/api/guest/bookings/create', data);
      setMessage({ type: 'success', text: 'Đặt bàn thành công!' });
      return { bookingId: response.data.booking._id }; // Trả về ID để hiển thị trong form
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Lỗi khi đặt bàn.' });
      throw err;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile toggle */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="md:hidden fixed top-4 left-4 z-20 p-2 bg-white rounded-lg shadow"
      >
        Menu
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-10 w-64 bg-white border-r transform transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:static md:translate-x-0 md:block`}
      >
        <nav className="py-6 space-y-2 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`block w-full text-left px-4 py-2 rounded-lg transition-all font-medium text-sm ${
                activeTab === tab.id ? 'bg-amber-100 text-amber-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        {message && (
          <p className={`${message.type === 'success' ? 'text-green-500' : 'text-red-500'} mb-4`}>
            {message.text}
          </p>
        )}
        <AnimatePresence mode="wait">
          {activeTab === 'bookTable' && (
            <motion.div
              key="bookTable"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <GuestBookingForm onSubmit={handleBookingSubmit} onTablesUpdate={onTablesUpdate} />
            </motion.div>
          )}
          {activeTab === 'cancelBooking' && (
            <motion.div
              key="cancelBooking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <GuestCancelForm />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default GuestSidebarBooking;