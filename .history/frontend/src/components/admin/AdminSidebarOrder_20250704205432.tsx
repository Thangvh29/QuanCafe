import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import OrderList from './OrderList';
import MenuManagement from './MenuManagement';
import AddMenuItem from './AddMenuItem';

interface Order {
  _id?: string;
  tableNumber: number;
  customerName: string;
  orderTime: string;
  items: { item: string; quantity: number }[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'food' | 'topping';
  subtype: string;
}

interface AdminSidebarOrderProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  menuItems: MenuItem[];
  orders: Order[];
  setMenuItems: (items: MenuItem[]) => void;
  setOrders: (orders: Order[]) => void;
  onMenuUpdate: () => void;
  onOrderUpdate: () => void;
  onEditOrder: (order: Order) => void;
}

const AdminSidebarOrder: React.FC<AdminSidebarOrderProps> = ({
  activeTab = 'todayOrders',
  onTabChange = () => {},
  menuItems,
  orders,
  setMenuItems,
  setOrders,
  onMenuUpdate,
  onOrderUpdate,
  onEditOrder,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [localActiveTab, setLocalActiveTab] = useState(activeTab);

  const handleTabChange = (tab: string) => {
    setLocalActiveTab(tab);
    onTabChange(tab);
    if (window.innerWidth < 768) setIsSidebarOpen(false); // auto close on mobile
  };

  const tabs = [
    { id: 'todayOrders', label: 'Quản lý đơn hàng hôm nay', icon: '📋' },
    { id: 'historyOrders', label: 'Lịch sử đơn hàng (7 ngày trước)', icon: '📅' },
    { id: 'addMenu', label: 'Thêm món', icon: '➕' },
    { id: 'manageMenu', label: 'Quản lý món', icon: '🍽️' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 relative overflow-hidden">
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed bottom-4 left-4 z-50 p-3 bg-amber-600 text-white rounded-full shadow-lg md:hidden hover:bg-amber-700 transition"
        aria-label="Toggle menu"
      >
        {isSidebarOpen ? '✖' : '☰'}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed md:relative top-0 left-0 h-full z-40 bg-white shadow-md transition-transform duration-300
          ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full'}
          md:translate-x-0 md:w-64
        `}
      >
        <nav className="py-6 space-y-1 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`block w-full text-left px-4 py-2 rounded-md text-sm font-medium transition-all
                ${localActiveTab === tab.id ? 'bg-amber-100 text-amber-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 pt-20 md:pt-6 md:ml-0">
        <AnimatePresence mode="wait">
          {localActiveTab === 'todayOrders' && (
            <motion.div
              key="todayOrders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <OrderList orders={orders} menuItems={menuItems} onOrderUpdate={onOrderUpdate} onEditOrder={onEditOrder} />
            </motion.div>
          )}
          {localActiveTab === 'historyOrders' && (
            <motion.div
              key="historyOrders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <OrderList orders={orders} menuItems={menuItems} onOrderUpdate={onOrderUpdate} onEditOrder={onEditOrder} />
            </motion.div>
          )}
          {localActiveTab === 'addMenu' && (
            <motion.div
              key="addMenu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <AddMenuItem onMenuUpdate={onMenuUpdate} />
            </motion.div>
          )}
          {localActiveTab === 'manageMenu' && (
            <motion.div
              key="manageMenu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <MenuManagement menuItems={menuItems} onMenuUpdate={onMenuUpdate} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminSidebarOrder;
