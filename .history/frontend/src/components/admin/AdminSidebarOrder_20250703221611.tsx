import React, { useState } from 'react';
import OrderList from './OrderList';
import MenuManagement from './MenuManagement';
import AddMenuItem from './AddMenuItem';

const AdminSidebarOrder: React.FC = () => {
  const [activeTab, setActiveTab] = useState('todayOrders');
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleOrderUpdate = () => setRefreshTrigger(prev => prev + 1);
  const handleEditOrder = (order: any) => console.log('Edit order:', order); // Thêm logic chỉnh sửa nếu cần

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

  React.useEffect(() => {
    fetchMenuItems();
    if (activeTab === 'todayOrders') fetchOrders('orders/today');
    else if (activeTab === 'historyOrders') fetchOrders('orders/history');
    else fetchOrders('orders');
  }, [activeTab, refreshTrigger]);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md">
        <nav className="mt-5">
          <a
            href="#"
            onClick={() => setActiveTab('todayOrders')}
            className={`block px-4 py-2 text-gray-600 hover:bg-gray-200 ${activeTab === 'todayOrders' ? 'bg-gray-200' : ''}`}
          >
            Quản lý đơn hàng hôm nay
          </a>
          <a
            href="#"
            onClick={() => setActiveTab('historyOrders')}
            className={`block px-4 py-2 text-gray-600 hover:bg-gray-200 ${activeTab === 'historyOrders' ? 'bg-gray-200' : ''}`}
          >
            Lịch sử đơn hàng (7 ngày trước)
          </a>
          <a
            href="#"
            onClick={() => setActiveTab('addMenu')}
            className={`block px-4 py-2 text-gray-600 hover:bg-gray-200 ${activeTab === 'addMenu' ? 'bg-gray-200' : ''}`}
          >
            Thêm món
          </a>
          <a
            href="#"
            onClick={() => setActiveTab('manageMenu')}
            className={`block px-4 py-2 text-gray-600 hover:bg-gray-200 ${activeTab === 'manageMenu' ? 'bg-gray-200' : ''}`}
          >
            Quản lý món
          </a>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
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
      </div>
    </div>
  );
};

export default AdminSidebarOrder;