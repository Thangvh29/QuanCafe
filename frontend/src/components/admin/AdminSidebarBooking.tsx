import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingList from './BookingList';
import BookingHistory from './BookingHistory';
import CreateBookingForm from './CreateBookingForm';
import TableManagement from './TableManagement';
import TableList from './TableList';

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

interface AdminSidebarBookingProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  bookings: Booking[];
  tables: Table[];
  onBookingUpdate: () => void;
  onTableUpdate: () => void;
}

const AdminSidebarBooking: React.FC<AdminSidebarBookingProps> = ({
  activeTab,
  onTabChange,
  bookings,
  tables,
  onBookingUpdate,
  onTableUpdate,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    if (tab === 'addBooking' || tab === 'addTable') {
      setIsModalOpen(true);
    } else {
      setIsModalOpen(false);
    }
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    onTabChange('manageTables');
  };

  const tabs = [
    { id: 'todayBookings', label: 'Đặt chỗ hôm nay', icon: '📅' },
    { id: 'historyBookings', label: 'Lịch sử đặt chỗ', icon: '🕘' },
    { id: 'addBooking', label: 'Thêm đặt chỗ', icon: '➕' },
    { id: 'manageTables', label: 'Danh sách bàn', icon: '🪑' },
    { id: 'addTable', label: 'Thêm bàn mới', icon: '🛠️' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed z-50 bottom-4 left-4 bg-amber-600 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md md:hidden"
        title="Mở menu"
      >
        {isSidebarOpen ? '✖' : '☰'}
      </button>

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
                activeTab === tab.id ? 'bg-amber-100 text-amber-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'todayBookings' && (
            <motion.div
              key="todayBookings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BookingList onAction={onBookingUpdate} />
            </motion.div>
          )}

          {activeTab === 'historyBookings' && (
            <motion.div
              key="historyBookings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BookingHistory onAction={onBookingUpdate} />
            </motion.div>
          )}

          {activeTab === 'addBooking' && (
            <motion.div
              key="addBooking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <CreateBookingForm onSubmitSuccess={onBookingUpdate} onClose={handleCloseModal} />
            </motion.div>
          )}

          {activeTab === 'manageTables' && (
            <motion.div
              key="manageTables"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <TableList onAction={onTableUpdate} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {isModalOpen && activeTab === 'addTable' && (
        <TableManagement onTableUpdate={onTableUpdate} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default AdminSidebarBooking;