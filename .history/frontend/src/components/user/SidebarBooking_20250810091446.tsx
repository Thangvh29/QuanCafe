import React, { useState } from 'react';
import BookingForm from './BookingForm';
import BookingHistory from './BookingHistory';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, Info } from 'lucide-react';

const SidebarBooking: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'form' | 'history' | 'info'>('form');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const tabs = [
    { id: 'form', label: 'Đặt bàn', icon: <CalendarDays size={18} /> },
    { id: 'history', label: 'Lịch sử', icon: <Clock size={18} /> },
    { id: 'info', label: 'Thông tin', icon: <Info size={18} /> },
  ];

  return (
    <div className="flex">
      {/* Sidebar */}
      <motion.div
        animate={{ width: sidebarOpen ? 220 : 60 }}
        className="bg-gray-900 text-white flex flex-col transition-all duration-300"
      >
        <div className="flex flex-col flex-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 p-3 hover:bg-gray-800 transition ${
                activeTab === tab.id ? 'bg-gray-800' : ''
              }`}
            >
              {tab.icon}
              {sidebarOpen && <span>{tab.label}</span>}
            </button>
          ))}
        </div>
        <button
          className="p-3 hover:bg-gray-800"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? '<' : '>'}
        </button>
      </motion.div>

      {/* Nội dung */}
      <div className="flex-1 p-4 bg-gray-50 min-h-screen">
        {activeTab === 'form' && (
          <BookingForm
            onSubmit={async (data) => {
              console.log('Đặt bàn:', data);
              // TODO: Gọi API đặt bàn ở đây
            }}
            onTablesUpdate={() => {}}
          />
        )}
        {activeTab === 'history' && (
          <BookingHistory
            onCancel={async (id) => {
              console.log('Huỷ bàn:', id);
              // TODO: Gọi API huỷ ở đây
            }}
          />
        )}
        {activeTab === 'info' && (
          <div>
            <h2 className="text-xl font-bold mb-4">Thông tin đặt bàn</h2>
            <p className="text-gray-700">
              Chọn tab "Đặt bàn" để đặt bàn mới hoặc "Lịch sử" để xem lại các bàn đã đặt.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidebarBooking;
