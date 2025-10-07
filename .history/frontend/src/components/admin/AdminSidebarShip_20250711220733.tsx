import React, { useState } from 'react';
import ShipManagement from './ShipManagement';
import ShipHistory from './ShipHistory';

const AdminSidebarShip: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'management' | 'history'>('management');

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <aside className="w-64 bg-white shadow-md h-[calc(100vh-64px)] p-4 fixed top-16 left-0">
        <h2 className="text-xl font-bold mb-6 text-gray-800">Quản lý giao hàng</h2>
        <nav className="space-y-2">
          <button
            onClick={() => setActiveTab('management')}
            className={`block w-full text-left py-2 px-4 rounded text-sm font-medium transition-all ${
              activeTab === 'management' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Quản lý đơn giao hàng
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`block w-full text-left py-2 px-4 rounded text-sm font-medium transition-all ${
              activeTab === 'history' ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Lịch sử đơn giao hàng
          </button>
        </nav>
      </aside>
      <main className="flex-1 p-6 ml-64">
        {activeTab === 'management' && <ShipManagement />}
        {activeTab === 'history' && <ShipHistory />}
      </main>
    </div>
  );
};

export default AdminSidebarShip;