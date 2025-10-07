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
    setLocalActiveTab(activeTab);
  };

  const handleTabChange = (tab: string) => {
    setLocalActiveTab(tab);
    onTabChange(tab);
  };

  const fetchMenuItems = async () => {
    try {
      const response = await fetch('/api/admin/order/menu');
      const data = await response.json();
      setMenuItems(data.items || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const fetchOrders = async (endpoint: string) => {
    try {
      const response = await fetch(`/api/admin/order/${endpoint}`);
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  useEffect(() => {
    fetchMenuItems();
    if (localActiveTab === 'todayOrders') fetchOrders('orders/today');
    else if (localActiveTab === 'historyOrders') fetchOrders('orders/history');
    else fetchOrders('orders');
  }, [localActiveTab, onOrderUpdate, onMenuUpdate]);

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-16'
        } bg-white shadow-md flex-shrink-0 transition-all duration-300`}
      >
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-gray-600 hover:text-gray-800 focus:outline-none"
        >
          {isSidebarOpen ? '←' : '→'}
        </button>
        {isSidebarOpen && (
          <nav className="py-6 space-y-1 px-4">
            {[
              { id: 'todayOrders', label: 'Quản lý đơn hàng hôm nay' },
              { id: 'historyOrders', label: 'Lịch sử đơn hàng (7 ngày trước)' },
              { id: 'addMenu', label: 'Thêm món' },
              { id: 'manageMenu', label: 'Quản lý món' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`block w-full text-left px-4 py-2 rounded-md transition-all font-medium text-sm ${
                  localActiveTab === tab.id
                    ? 'bg-amber-100 text-amber-700'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {localActiveTab === 'todayOrders' && (
          <OrderList
            orders={orders}
            menuItems={menuItems}
            onOrderUpdate={handleOrderUpdate}
            onEditOrder={onEditOrder}
          />
        )}
        {localActiveTab === 'historyOrders' && (
          <OrderList
            orders={orders}
            menuItems={menuItems}
            onOrderUpdate={handleOrderUpdate}
            onEditOrder={onEditOrder}
          />
        )}
        {localActiveTab === 'addMenu' && <AddMenuItem onMenuUpdate={onMenuUpdate} />}
        {localActiveTab === 'manageMenu' && (
          <MenuManagement
            menuItems={menuItems}
            onMenuUpdate={onMenuUpdate}
          />
        )}
      </main>
    </div>
  );
};

export default AdminSidebarOrder;