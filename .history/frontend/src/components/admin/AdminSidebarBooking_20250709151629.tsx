import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingList from './BookingList';
import CreateBookingForm from './CreateBookingForm';
import TableManagement from './TableManagement';
import TableList from './TableList';

interface AdminSidebarBookingProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const AdminSidebarBooking: React.FC<AdminSidebarBookingProps> = ({
  activeTab = 'todayBookings',
  onTabChange = () => {},
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [localActiveTab, setLocalActiveTab] = useState(activeTab);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTabChange = (tab: string) => {
    setLocalActiveTab(tab);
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
    setLocalActiveTab('manageTables'); // Quay lại danh sách bàn sau khi đóng modal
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
      {/* 🔘 Mobile Toggle Bubble */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed z-50 bottom-4 left-4 bg-amber-600 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md md:hidden"
        title="Mở menu"
      >
        {isSidebarOpen ? '✖' : '☰'}
      </button>

      {/* 📦 Sidebar */}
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
                localActiveTab === tab.id ? 'bg-amber-100 text-amber-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* 📋 Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          {localActiveTab === 'todayBookings' && (
            <motion.div
              key="todayBookings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BookingList isHistory={false} onAction={() => handleTabChange(localActiveTab)} />
            </motion.div>
          )}

          {localActiveTab === 'historyBookings' && (
            <motion.div
              key="historyBookings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BookingList isHistory={true} onAction={() => handleTabChange(localActiveTab)} />
            </motion.div>
          )}

          {localActiveTab === 'addBooking' && (
            <motion.div
              key="addBooking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <CreateBookingForm onSubmitSuccess={() => handleTabChange(localActiveTab)} onClose={handleCloseModal} />
            </motion.div>
          )}

          {localActiveTab === 'manageTables' && (
            <motion.div
              key="manageTables"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <TableList onAction={() => handleTabChange(localActiveTab)} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal for Table Management */}
      <AnimatePresence>
        {isModalOpen && localActiveTab === 'addTable' && (
          <motion.div
            key="addTableModal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          >
            <TableManagement onTableUpdate={handleCloseModal} onClose={handleCloseModal} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminSidebarBooking;