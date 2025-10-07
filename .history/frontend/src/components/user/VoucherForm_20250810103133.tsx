import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import VoucherCard from './VoucherCard';
import { useAuth } from '../../context/AuthProvider';

interface Voucher {
  _id: string;
  code: string;
  discountPercentage: number;
  expiryDate: string;
  conditions: string;
  isActive: boolean;
  maxDiscountAmount?: number;
  minOrderAmount?: number;
  usageLimit?: number;
  isSaved?: boolean;
}

const getInitialViewMode = (): 'all' | 'saved' => {
  const stored = localStorage.getItem('voucherViewMode');
  if (stored === 'all' || stored === 'saved') return stored;
  return 'all';
};

const VoucherForm: React.FC = () => {
  const { token, user } = useAuth();
  const isAuthenticated = !!token;
  const isUserRole = user?.role === 'user';

  const [viewMode, setViewMode] = useState<'all' | 'saved'>(getInitialViewMode);
  const [allVouchers, setAllVouchers] = useState<Voucher[]>([]);
  const [savedVouchers, setSavedVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lưu viewMode vào localStorage
  useEffect(() => {
    localStorage.setItem('voucherViewMode', viewMode);
  }, [viewMode]);

  // Fetch all vouchers
  const fetchAllVouchers = useCallback(async () => {
    try {
      const res = await axios.get('/api/user/voucher', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setAllVouchers(res.data.vouchers || []);
    } catch (err) {
      console.error('Error fetching all vouchers:', err);
      throw err;
    }
  }, [token]);

  // Fetch saved vouchers
  const fetchSavedVouchers = useCallback(async () => {
    if (!isAuthenticated || !isUserRole) {
      setSavedVouchers([]);
      return;
    }
    
    try {
      const res = await axios.get('/api/user/voucher/saved-vouchers', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSavedVouchers(res.data.vouchers || []);
    } catch (err) {
      console.error('Error fetching saved vouchers:', err);
      setSavedVouchers([]);
      throw err;
    }
  }, [token, isAuthenticated, isUserRole]);

  // Fetch dữ liệu dựa trên viewMode
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        if (viewMode === 'all') {
          await fetchAllVouchers();
        } else {
          await fetchSavedVouchers();
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Lỗi khi lấy danh sách voucher');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [viewMode, fetchAllVouchers, fetchSavedVouchers]);

  // Handle save voucher
  const handleSaveVoucher = async (voucherId: string) => {
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để lưu voucher.');
      return;
    }
    if (!isUserRole) {
      setError('Chỉ tài khoản user mới được lưu voucher.');
      return;
    }

    setError(null);

    try {
      await axios.post(
        '/api/user/voucher/save',
        { voucherId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh cả hai danh sách để đảm bảo đồng bộ
      await Promise.all([
        fetchAllVouchers(),
        fetchSavedVouchers()
      ]);

      // Chuyển sang tab "Voucher đã lưu"
      setViewMode('saved');
      
    } catch (err: any) {
      console.error('Error saving voucher:', err);
      const message = err.response?.data?.message || 'Không thể lưu voucher.';
      setError(message);
    }
  };

  // Handle remove saved voucher
  const handleRemoveVoucher = async (voucherId: string) => {
    if (!isAuthenticated || !isUserRole) {
      setError('Không có quyền thực hiện thao tác này.');
      return;
    }

    setError(null);

    try {
      await axios.post(
        '/api/user/voucher/remove',
        { voucherId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh cả hai danh sách
      await Promise.all([
        fetchAllVouchers(),
        fetchSavedVouchers()
      ]);
      
    } catch (err: any) {
      console.error('Error removing voucher:', err);
      const message = err.response?.data?.message || 'Không thể xóa voucher.';
      setError(message);
    }
  };

  // Handle use voucher
  const handleUseVoucher = (code: string) => {
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để sử dụng voucher.');
      return;
    }
    if (!isUserRole) {
      setError('Chỉ tài khoản user mới được sử dụng voucher.');
      return;
    }
    console.log('Sử dụng voucher:', code);
    // TODO: Implement voucher usage logic
    // Có thể redirect đến trang checkout hoặc áp dụng voucher vào giỏ hàng
  };

  // Handle view mode change
  const handleViewModeChange = (newMode: 'all' | 'saved') => {
    setViewMode(newMode);
    setError(null);
  };

  const vouchersToShow = viewMode === 'all' ? allVouchers : savedVouchers;

  return (
    <div className="space-y-6">
      {/* Tab buttons */}
      <div className="flex gap-4">
        <button
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            viewMode === 'all' 
              ? 'bg-amber-600 text-white shadow-md' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
          onClick={() => handleViewModeChange('all')}
        >
          Tất cả voucher
        </button>
        <button
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            viewMode === 'saved' 
              ? 'bg