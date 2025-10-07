import React, { useEffect } from 'react';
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

  const handleOrderUpdate = () => {
    onOrderUpdate();
  };

  const handleTabChange = (tab: string) => {
    setLocalActiveTab(tab);
    onTabChange(tab);
  };

  useEffect(() => {
    if (localActiveTab === 'todayOrders' || localActiveTab === 'historyOrders') {
      onOrderUpdate();
    }
    if (localActiveTab === 'addMenu' || localActiveTab === 'manageMenu') {
      onMenuUpdate();
    }
  }, [localActiveTab, onOrderUpdate, onMenuUpdate]);

  const sidebarTabs = [
    { id: 'todayOrders', label: 'Đơn hôm nay' },
    { id: 'historyOrders', label: 'Lịch sử đơn' },
    { id: 'addMenu', label: 'Thêm món' },
    { id: 'manageMenu', label: 'Quản lý món' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-16'
        } bg-white shadow-md flex-shrink-0 transition-all duration-300 flex flex-col`}
      >
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-gray-500 hover:text-amber-600 self-end"
        >
          {isSidebarOpen ? '«' : '»'}
        </button>
        {isSidebarOpen && (
          <nav className="py-6 px-4 space-y-2">
            {sidebarTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`block w-full text-left px-4 py-2 rounded-lg transition-all duration-200 font-medium text-sm ${
                  localActiveTab === tab.id
                    ? 'bg-amber-100 text-amber-700 font-semibold shadow'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        )}
      </aside>

      <main className="flex-1 p-6 overflow-y-auto bg-white rounded-tl-xl shadow-inner">
        {localActiveTab === 'todayOrders' || localActiveTab === 'historyOrders' ? (
          <OrderList
            orders={orders}
            menuItems={menuItems}
            onOrderUpdate={handleOrderUpdate}
            onEditOrder={onEditOrder}
          />
        ) : localActiveTab === 'addMenu' ? (
          <AddMenuItem onMenuUpdate={onMenuUpdate} />
        ) : localActiveTab === 'manageMenu' ? (
          <MenuManagement menuItems={menuItems} onMenuUpdate={onMenuUpdate} />
        ) : null}
      </main>
    </div>
  );
};

export default AdminSidebarOrder;