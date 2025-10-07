import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { debounce } from 'lodash';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarVoucher from '../../components/admin/AdminSidebarVoucher';
import { toast } from 'react-toastify';

interface Voucher {
  _id: string;
  discountPercentage: number;
  expiryDate: string;
  conditions: string;
  isActive: boolean;
  code: string;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
  createdAt: string;
  updatedAt: string;
}

const VoucherManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'activeVouchers' | 'historyVouchers' | 'addVoucher' | 'manageVouchers'>('manageVouchers');
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      if (activeTab !== 'addVoucher') {
        fetchVouchers(activeTab);
      }
    }
  }, [user, navigate, location, activeTab]);

  const fetchVouchers = debounce(async (tab: string) => {
    try {
      const endpoint = `${import.meta.env.VITE_API_URL}/api/admin/voucher`;
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setVouchers(response.data.vouchers || []);
    } catch (error) {
      console.error('Error fetching vouchers:', error);
      toast.error('Lỗi khi tải danh sách voucher');
    }
  }, 500);

  const handleVoucherUpdate = () => {
    if (activeTab !== 'addVoucher') {
      fetchVouchers(activeTab);
    }
  };

  const handleTabChange = (tab: 'activeVouchers' | 'historyVouchers' | 'addVoucher' | 'manageVouchers') => {
    setActiveTab(tab);
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] pt-0">
      <AdminSidebarVoucher
        activeTab={activeTab}
        onTabChange={handleTabChange}
        vouchers={vouchers}
        onVoucherUpdate={handleVoucherUpdate}
      />
    </div>
  );
};

export default VoucherManagementPage;