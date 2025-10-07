import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import OrderList from './OrderList';
import OrderHistory from './OrderHistory';
import MenuManagement from './MenuManagement';
import AddMenuItem from './AddMenuItem';
import { ModalProvider } from './ModalContext';

interface Order {
  _id?: string;
  tableNumber: number | null;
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
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [localActiveTab, setLocalActiveTab] = React.useState(activeTab);

  const handleTabChange = (tab: string) => {
    console.log('Switching to tab:', tab);
    setLocalActiveTab(tab);
    onTabChange(tab);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <ModalProvider>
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
            {[
              { id: 'todayOrders', label: 'Quản lý đơn hàng hôm nay', icon: '📋' },
              { id: 'historyOrders', label: 'Lịch sử đơn hàng (7 ngày trước)', icon: '📅' },
              { id: 'addMenu', label: 'Thêm món', icon: '➕' },
              { id: 'manageMenu', label: 'Quản lý món', icon: '🍽️' },
            ].map((tab) => (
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

        <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
          <AnimatePresence mode="wait">
            {localActiveTab === 'todayOrders' && (
              <motion.div
                key="todayOrders"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <OrderList
                  orders={orders}
                  menuItems={menuItems}
                  onOrderUpdate={onOrderUpdate}
                />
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
                <OrderHistory menuItems={menuItems} />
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
    </ModalProvider>
  );
};

export default AdminSidebarOrder;