import React, { useEffect, useState } from 'react';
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
}

// ✅ Lấy viewMode từ localStorage ngay khi khởi tạo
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

  // Lưu viewMode vào localStorage mỗi khi thay đổi
  useEffect(() => {
    localStorage.setItem('voucherViewMode', viewMode);
  }, [viewMode]);

  // Fetch dữ liệu
  useEffect(() => {
    const fetchVouchers = async () => {
      setLoading(true);
      setError(null);
      try {
        if (viewMode === 'all') {
          const res = await axios.get('/api/user/voucher', {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          setAllVouchers(res.data.vouchers || []);
        } else if (isAuthenticated && isUserRole) {
          const res = await axios.get('/api/user/voucher/saved-vouchers', {
            headers: { Authorization: `Bearer ${token}` },
          });
          setSavedVouchers(res.data.vouchers || []);
        } else {
          setSavedVouchers([]);
        }
      } catch (err) {
        console.error(err);
        setError('Lỗi khi lấy danh sách voucher');
      } finally {
        setLoading(false);
      }
    };

    fetchVouchers();
  }, [viewMode, token, isAuthenticated, isUserRole]);

  // Lưu voucher
  const handleSaveVoucher = async (voucherId: string) => {
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để lưu voucher.');
      return;
    }
    if (!isUserRole) {
      setError('Chỉ tài khoản user mới được lưu voucher.');
      return;
    }

    try {
      await axios.post(
        '/api/user/voucher/save',
        { voucherId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const voucher = allVouchers.find((v) => v._id === voucherId);
      if (voucher && !savedVouchers.some((v) => v._id === voucherId)) {
        setSavedVouchers((prev) => [...prev, voucher]);
      }
      setAllVouchers((prev) => prev.filter((v) => v._id !== voucherId));
      setViewMode('saved'); // Chuyển sang tab đã lưu
    } catch (err) {
      console.error(err);
      setError('Không thể lưu voucher.');
    }
  };

  // Sử dụng voucher
  const handleUseVoucher = (code: string) => {
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để sử dụng voucher.');
      return;
    }
    if (!isUserRole) {
      setError('Chỉ tài khoản user mới được sử dụng voucher.');
      return;
    }
    console.log('Dùng voucher:', code);
    // TODO: gọi API áp dụng voucher nếu cần
  };

  const vouchersToShow = viewMode === 'all' ? allVouchers : savedVouchers;

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Tab chọn */}
      <div className="flex gap-4">
        <button
          className={`px-4 py-2 rounded ${viewMode === 'all' ? 'bg-amber-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setViewMode('all')}
        >
          Tất cả voucher
        </button>
        <button
          className={`px-4 py-2 rounded ${viewMode === 'saved' ? 'bg-amber-600 text-white' : 'bg-gray-200'}`}
          onClick={() => setViewMode('saved')}
        >
          Voucher đã lưu
        </button>
      </div>

      {/* Danh sách voucher */}
      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : vouchersToShow.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vouchersToShow.map((voucher) => (
            <VoucherCard
              key={voucher._id}
              voucher={voucher}
              isSaved={viewMode === 'saved'}
              onSave={handleSaveVoucher}
              onUse={handleUseVoucher}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">
          {viewMode === 'saved' ? 'Bạn chưa lưu voucher nào' : 'Không có voucher nào'}
        </p>
      )}
    </div>
  );
};

export default VoucherForm;
