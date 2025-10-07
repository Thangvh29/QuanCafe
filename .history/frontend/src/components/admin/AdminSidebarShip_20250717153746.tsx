import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ShipManagement from './ShipManagement';
import ShipHistory from './ShipHistory';
import ShipCreate from './ShipCreate';

interface AdminSidebarShipProps {
  activeTab?: 'create' | 'management' | 'history';
  onTabChange: (tab: 'create' | 'management' | 'history') => void;
  shippings: any[];
  onShippingUpdate: () => void;
  onOrderUpdate: () => void;
}

const AdminSidebarShip: React.FC<AdminSidebarShipProps> = ({
  activeTab = 'management',
  onTabChange,
  shippings,
  onShippingUpdate,
  onOrderUpdate,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleTabChange = (tab: 'create' | 'management' | 'history') => {
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const tabs = [
    { id: 'create', label: 'Tạo đơn giao hàng', icon: '📦' },
    { id: 'management', label: 'Quản lý đơn giao hàng', icon: '🚚' },
    { id: 'history', label: 'Lịch sử đơn giao hàng', icon: '📅' },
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
              onClick={() => handleTabChange(tab.id as 'create' | 'management' | 'history')}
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
          {activeTab === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ShipCreate
                onOrderUpdate={onOrderUpdate}
                onShippingUpdate={onShippingUpdate}
              />
            </motion.div>
          )}
          {activeTab === 'management' && (
            <motion.div
              key="management"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <ShipManagement
                isHistory={false}
                onAction={onShippingUpdate}
                shippings={shippings}
                onOrderUpdate={onOrderUpdate}
              />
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
              <ShipHistory
                isHistory={true}
                onAction={onShippingUpdate}
                shippings={shippings}
                onOrderUpdate={onOrderUpdate}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminSidebarShip;