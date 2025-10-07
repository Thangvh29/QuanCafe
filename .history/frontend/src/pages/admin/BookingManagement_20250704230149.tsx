import React, { useState } from 'react';
import AdminSidebarBooking from '../../components/admin/AdminSidebarBooking';
import BookingList from '../../components/admin/BookingList';
import CreateBookingForm from '../../components/admin/CreateBookingForm';
import { motion, AnimatePresence } from 'framer-motion';

const BookingManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'list' | 'history' | 'create'>('list');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleTabChange = (tab: 'list' | 'history' | 'create') => {
    setActiveTab(tab);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleAction = () => {
    setActiveTab(activeTab); // trigger re-render
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      {/* 🔘 Mobile Bubble Toggle */}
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
        <AdminSidebarBooking
          onShowList={() => handleTabChange('list')}
          onShowHistory={() => handleTabChange('history')}
          onShowCreate={() => handleTabChange('create')}
        />
      </aside>

      {/* 📋 Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">📅 Quản Lý Đặt Chỗ</h2>

        <AnimatePresence mode="wait">
          {activeTab === 'list' && (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BookingList isHistory={false} onAction={handleAction} />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <BookingList isHistory={true} onAction={handleAction} />
            </motion.div>
          )}

          {activeTab === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <CreateBookingForm onSubmitSuccess={handleAction} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default BookingManagement;
