import React from 'react';
import { ShoppingBag, Coffee } from 'lucide-react';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="w-64 bg-white shadow-lg h-screen p-4">
      <h2 className="text-xl font-semibold text-amber-700 mb-6">Quản lý</h2>
      <nav className="space-y-2">
        <button
          onClick={() => onTabChange('orders')}
          className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg text-gray-700 hover:text-white hover:bg-amber-600 transition-colors ${activeTab === 'orders' ? 'bg-amber-600 text-white' : ''}`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Quản lý đơn hàng</span>
        </button>
        <button
          onClick={() => onTabChange('menu')}
          className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg text-gray-700 hover:text-white hover:bg-amber-600 transition-colors ${activeTab === 'menu' ? 'bg-amber-600 text-white' : ''}`}
        >
          <Coffee className="w-5 h-5" />
          <span>Quản lý món</span>
        </button>
      </nav>
    </div>
  );
};

export default AdminSidebar;