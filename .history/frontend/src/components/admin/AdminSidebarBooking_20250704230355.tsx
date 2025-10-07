import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingList from './BookingList';
import CreateBookingForm from './CreateBookingForm';

interface AdminSidebarBookingProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onRefresh?: () => void;
}

const AdminSidebarBooking: React.FC<AdminSidebarBookingProps> = ({
  activeTab = 'todayBooking',
  onTabChange = () => {},
  onRefresh = () => {},
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [localActiveTab, setLocalActiveTab] = React.useState(activeTab);

  const handleTabChange = (tab: string) => {
    setLocalActiveTab(tab);
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const tabs = [
    { id: 'todayBooking', label: 'Đặt chỗ hôm nay', icon: '📅' },
    { id: 'historyBooking', label: 'Lịch sử đặt chỗ', icon: '🕓' },
    { id: 'addBooking', label: 'Thêm đặt chỗ', icon: '➕' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      {/* Mobile Toggle Button */}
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
                localActiveTab === tab.id
                  ? 'bg-amber-100 text-amber-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto md:ml-64">
        <AnimatePresence mode="wait">
          {localActiveTab === 'todayBooking' && (
            <motion.div
              key="todayBooking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                📅 Quản Lý Đặt Chỗ
              </h2>
              <BookingList isHistory={false} onAction={onRefresh} />
            </motion.div>
          )}

          {localActiveTab === 'historyBooking' && (
            <motion.div
              key="historyBooking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                🕓 Lịch Sử Đặt Chỗ
              </h2>
              <BookingList isHistory={true} onAction={onRefresh} />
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
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                ➕ Thêm Đặt Chỗ
              </h2>
              <CreateBookingForm onSubmitSuccess={onRefresh} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminSidebarBooking;