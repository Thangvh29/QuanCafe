import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AdminSidebarBookingProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const AdminSidebarBooking: React.FC<AdminSidebarBookingProps> = ({
  activeTab = 'todayBookings',
  onTabChange = () => {},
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
    { id: 'todayBookings', label: 'Đặt chỗ hôm nay', icon: '📅' },
    { id: 'historyBookings', label: 'Lịch sử đặt chỗ', icon: '🕘' },
    { id: 'addBooking', label: 'Thêm đặt chỗ', icon: '➕' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      {/* 🔘 Toggle Bubble for Mobile */}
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

      {/* 📋 Main Content Outlet Placeholder */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          {/* Tùy bạn: Chèn nội dung động vào đây nếu dùng chung file,
              hoặc dùng thẻ Outlet nếu tách từng component theo route */}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminSidebarBooking;
