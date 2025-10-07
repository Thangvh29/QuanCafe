// AdminSidebarOrder.tsx (Responsive)
import React, { useState } from 'react';
import { Menu, UtensilsCrossed, ClipboardList, LogOut } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onMenuUpdate: () => void;
  onOrderUpdate: () => void;
  menuItems: any[];
  orders: any[];
  setMenuItems: React.Dispatch<React.SetStateAction<any[]>>;
  setOrders: React.Dispatch<React.SetStateAction<any[]>>;
  onEditOrder: (order: any) => void;
}

const AdminSidebarOrder: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const tabs = [
    { key: 'todayOrders', label: 'Đơn hôm nay', icon: ClipboardList },
    { key: 'historyOrders', label: 'Lịch sử đơn', icon: UtensilsCrossed },
    { key: 'menu', label: 'Thực đơn', icon: Menu },
  ];

  return (
    <>
      {/* Toggle Button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded shadow"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-40 transform transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:relative md:block`}
      >
        <div className="h-full flex flex-col p-6 space-y-4">
          <h2 className="text-xl font-bold text-amber-600">Quản lý Đơn hàng</h2>
          <nav className="flex flex-col space-y-2">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => {
                  onTabChange(key);
                  setSidebarOpen(false);
                }}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-left transition-all
                  ${activeTab === key
                    ? 'bg-amber-100 text-amber-700 font-semibold'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-amber-600'}`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="mt-auto">
            <button
              onClick={() => {
                localStorage.removeItem('token');
                window.location.href = '/login';
              }}
              className="w-full flex items-center justify-start space-x-2 text-sm px-4 py-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-5 h-5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSidebarOrder;
