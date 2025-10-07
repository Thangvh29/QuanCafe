import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import VoucherList from './VoucherList';
import VoucherCreate from './VoucherCreate';
import VoucherManagement from './VoucherManagement';

interface Voucher {
  _id?: string;
  discountPercentage: number;
  expiryDate: string;
  conditions: string;
  isActive: boolean;
  code: string;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
}

interface AdminSidebarVoucherProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  vouchers: Voucher[];
  onVoucherUpdate: () => void;
}

const AdminSidebarVoucher: React.FC<AdminSidebarVoucherProps> = ({
  activeTab,
  onTabChange,
  vouchers,
  onVoucherUpdate,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleTabChange = (tab: string) => {
    onTabChange(tab);
    if (tab === 'addVoucher') {
      setIsModalOpen(true);
    } else {
      setIsModalOpen(false);
    }
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    onTabChange('manageVouchers');
  };

  const tabs = [
    { id: 'activeVouchers', label: 'Voucher hôm nay', icon: '🎟️' },
    { id: 'historyVouchers', label: 'Lịch sử voucher', icon: '🕘' },
    { id: 'addVoucher', label: 'Thêm voucher', icon: '➕' },
    { id: 'manageVouchers', label: 'Quản lý voucher', icon: '📋' },
  ];

  return (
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
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`block w-full text-left px-4 py-2 rounded-lg transition-all font-medium text-sm ${
                activeTab === tab.id ? 'bg-amber-100 text-amber-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === 'activeVouchers' && (
            <motion.div
              key="activeVouchers"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <VoucherList isHistory={false} vouchers={vouchers} onAction={onVoucherUpdate} />
            </motion.div>
          )}

          {activeTab === 'historyVouchers' && (
            <motion.div
              key="historyVouchers"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <VoucherList isHistory={true} vouchers={vouchers} onAction={onVoucherUpdate} />
            </motion.div>
          )}

          {activeTab === 'addVoucher' && (
            <motion.div
              key="addVoucher"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <VoucherCreate onSubmitSuccess={onVoucherUpdate} onClose={handleCloseModal} />
            </motion.div>
          )}

          {activeTab === 'manageVouchers' && (
            <motion.div
              key="manageVouchers"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <VoucherManagement vouchers={vouchers} onVoucherUpdate={onVoucherUpdate} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {isModalOpen && activeTab === 'addVoucher' && (
        <VoucherCreate onSubmitSuccess={onVoucherUpdate} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default AdminSidebarVoucher;