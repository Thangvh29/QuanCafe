import React, { useState, useEffect } from 'react';
import OrderList from './OrderList';
import MenuManagement from './MenuManagement';
import AddMenuItem from './AddMenuItem';

const AdminSidebarOrder: React.FC = () => {
  const [activeTab, setActiveTab] = useState('todayOrders');
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleOrderUpdate = () => setRefreshTrigger(prev => prev + 1);
  const handleEditOrder = (order: any) => console.log('Edit order:', order);

  const fetchMenuItems = async () => {
    const response = await fetch('/api/admin/order/menu');
    const data = await response.json();
    setMenuItems(data.items || []);
  };

  const fetchOrders = async (endpoint: string) => {
    const response = await fetch(`/api/admin/order/${endpoint}`);
    const data = await response.json();
    setOrders(data.orders || []);
  };

  useEffect(() => {
    fetchMenuItems();
    if (activeTab === 'todayOrders') fetchOrders('orders/today');
    else if (activeTab === 'historyOrders') fetchOrders('orders/history');
    else fetchOrders('orders');
  }, [activeTab, refreshTrigger]);

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex-shrink-0">
        <nav className="py-6 space-y-1 px-4">
          {[ 
            { id: 'todayOrders', label: 'Quản lý đơn hàng hôm nay' },
            { id: 'historyOrders', label: 'Lịch sử đơn hàng (7 ngày trước)' },
            { id: 'addMenu', label: 'Thêm món' },
            { id: 'manageMenu', label: 'Quản lý món' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`block w-full text-left px-4 py-2 rounded-md transition-all font-medium text-sm ${
                activeTab === tab.id
                  ? 'bg-amber-100 text-amber-700' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        {activeTab === 'todayOrders' && (
          <OrderList
            orders={orders}
            menuItems={menuItems}
            onOrderUpdate={handleOrderUpdate}
            onEditOrder={handleEditOrder}
          />
        )}
        {activeTab === 'historyOrders' && (
          <OrderList
            orders={orders}
            menuItems={menuItems}
            onOrderUpdate={handleOrderUpdate}
            onEditOrder={handleEditOrder}
          />
        )}
        {activeTab === 'addMenu' && <AddMenuItem onMenuUpdate={handleOrderUpdate} />}
        {activeTab === 'manageMenu' && (
          <MenuManagement
            menuItems={menuItems}
            onMenuUpdate={handleOrderUpdate}
          />
        )}
      </main>
    </div>
  );
};

export default AdminSidebarOrder;
