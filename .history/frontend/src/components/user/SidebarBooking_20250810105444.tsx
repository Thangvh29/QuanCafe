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
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // Hàm xử lý đặt bàn với thông báo
  const handleBookingSubmit = async (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    customerName: string;
    phoneNumber: string;
  }) => {
    try {
      await axios.post('/api/user/booking/', data, { // Thêm dấu "/" cuối
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      
      setMessage({ type: 'success', text: 'Đặt bàn thành công!' });
      onBookingUpdate(); // Cập nhật danh sách booking
      
      // Xóa thông báo sau 3 giây
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      console.error('Booking error:', error);
      const errorMessage = error.response?.data?.message || 'Đặt bàn thất bại. Vui lòng thử lại.';
      setMessage({ type: 'error', text: errorMessage });
      
      // Xóa thông báo sau 5 giây
      setTimeout(() => setMessage(null), 5000);
      throw error; // Để BookingForm có thể xử lý error
    }
  };

  // Hàm xử lý hủy booking với thông báo
  const handleBookingCancel = async (id: string) => {
    try {
      await axios.put(`/api/user/booking/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      
      setMessage({ type: 'success', text: 'Hủy đặt bàn thành công!' });
      onBookingUpdate();
      
      // Xóa thông báo sau 3 giây
      setTimeout(() => setMessage(null), 3000);
    } catch (error: any) {
      console.error('Cancel booking error:', error);
      const errorMessage = error.response?.data?.message || 'Hủy đặt bàn thất bại. Vui lòng thử lại.';
      setMessage({ type: 'error', text: errorMessage });
      
      // Xóa thông báo sau 5 giây
      setTimeout(() => setMessage(null), 5000);
      throw error;
    }
  };

  const tabs = [
    { id: 'bookTable', label: 'Đặt bàn', icon: '📅' },
    { id: 'bookingHistory', label: 'Lịch sử đặt bàn', icon: '🕘' }
  ];

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      {/* Thông báo toàn cục */}
      {message && (
        <div 
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            message.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}
        >
          {message.text}
        </div>
      )}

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
                onSubmit={handleBookingSubmit}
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
              <BookingHistory onCancel={handleBookingCancel} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default SidebarBooking;