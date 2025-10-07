import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import OrderMenu from './OrderMenu';
import OrderHistory from './OrderHistory';
import OrderTable from './OrderTable';

const tabs = [
  { id: 'menu', label: 'Chọn món', icon: '🍽️' },
  { id: 'history', label: 'Lịch sử', icon: '📜' },
  { id: 'table', label: 'Chọn bàn', icon: '🪑' },
];

const SidebarOrder: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'menu' | 'history' | 'table'>('table');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-gray-100">
      {/* Nút toggle sidebar trên mobile */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded shadow"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? '✖' : '☰'}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100vh-64px)] w-64 bg-white shadow-md z-40 transition-transform duration-300 
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:static md:translate-x-0 md:block`}
      >
        <nav className="py-6 space-y-2 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as 'menu' | 'history' | 'table');
                setIsSidebarOpen(false);
              }}
              className={`block w-full text-left px-4 py-2 rounded-lg ${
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

      {/* Nội dung */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto h-[calc(100vh-4rem)]">
        <AnimatePresence mode="wait">
          {activeTab === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <OrderMenu />
            </motion.div>
          )}
          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <OrderHistory />
            </motion.div>
          )}
          {activeTab === 'table' && (
            <motion.div
              key="table"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3 }}
            >
              <OrderTable />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default SidebarOrder;
