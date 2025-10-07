import React from 'react';

interface AdminSidebarBookingProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'todayBookings', label: 'Đặt bàn hôm nay', icon: '📋' },
  { id: 'historyBookings', label: 'Lịch sử đặt bàn', icon: '📅' },
  { id: 'addBooking', label: 'Tạo đặt bàn', icon: '➕' },
];

const AdminSidebarBooking: React.FC<AdminSidebarBookingProps> = ({ activeTab, onTabChange }) => {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <aside className={`bg-white border-r transition-all duration-300 ${isOpen ? 'w-64' : 'w-16'} h-screen fixed md:static z-40`}>
      <button
        className="md:hidden p-2 m-2 rounded bg-gray-100 hover:bg-gray-200"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '✖' : '☰'}
      </button>
      <nav className="mt-4 space-y-1 px-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`block w-full text-left px-4 py-2 rounded-md font-medium text-sm transition-all ${
              activeTab === tab.id
                ? 'bg-amber-100 text-amber-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
            title={!isOpen ? tab.label : undefined}
          >
            {isOpen ? tab.label : tab.icon}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default AdminSidebarBooking;
