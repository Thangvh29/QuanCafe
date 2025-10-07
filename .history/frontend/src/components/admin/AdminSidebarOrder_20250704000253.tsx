import React from 'react';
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
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [localActiveTab, setLocalActiveTab] = React.useState(activeTab);

  const handleTabChange = (tab: string) => {
    setLocalActiveTab(tab);
    onTabChange(tab);
  };

  const tabs = [
    { id: 'todayOrders', label: 'Quản lý đơn hàng hôm nay', icon: '📋' },
    { id: 'historyOrders', label: 'Lịch sử đơn hàng (7 ngày trước)', icon: '📅' },
    { id: 'addMenu', label: 'Thêm món', icon: '➕' },
    { id: 'manageMenu', label: 'Quản lý món', icon: '🍽️' },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden relative">
      {/* Toggle Button for Mobile */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="p-2 text-gray-600 hover:text-gray-800 focus:outline-none md:hidden fixed top-2 left-2 z-50 bg-white shadow rounded"
      >
        {isSidebarOpen ? '✖' : '☰'}
      </button>

      {/* Sidebar */}
      <aside
        className={`${
            isSidebarOpen ? 'w-64' : 'w-0 md:w-16'
        } bg-white shadow-md flex-shrink-0 transition-all duration-300 overflow-hidden z-40 h-full fixed md:static`}
        >
        <nav className="py-6 space-y-1 px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`block w-full text-left px-4 py-2 rounded-md transition-all font-medium text-sm ${
                localActiveTab === tab.id ? 'bg-amber-100 text-amber-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
              title={!isSidebarOpen && window.innerWidth >= 768 ? tab.label : undefined}
            >
              {isSidebarOpen || window.innerWidth < 768 ? tab.label : tab.icon}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto md:ml-0 ml-0 md:ml-0">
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