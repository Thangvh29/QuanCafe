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
const initialViewMode = (() => {
  const stored = localStorage.getItem('voucherViewMode');
  if (stored === 'all' || stored === 'saved') return stored;
  return 'all';
})();

const VoucherForm: React.FC = () => {
  const { token, user } = useAuth();
  const [allVouchers, setAllVouchers] = useState<Voucher[]>([]);
  const [savedVouchers, setSavedVouchers] = useState<Voucher[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'saved'>(initialViewMode);

  // Lưu viewMode vào localStorage mỗi khi thay đổi
  useEffect(() => {
    localStorage.setItem('voucherViewMode', viewMode);
  }, [viewMode]);

  // Lấy dữ liệu voucher
  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        const res = await axios.get('/api/user/voucher', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setAllVouchers(res.data.vouchers);
        setError(null);
      } catch (err) {
        console.error('Fetch vouchers error:', err);
        setError('Lỗi khi lấy danh sách voucher');
      }
    };

    const fetchSavedVouchers = async () => {
      if (token && user) {
        try {
          const res = await axios.get('/api/user/voucher/saved-vouchers', {
            headers: { Authorization: `Bearer ${token}` },
          });
          setSavedVouchers(res.data.vouchers);
        } catch (err) {
          console.error('Fetch saved vouchers error:', err);
          setError('Lỗi khi lấy danh sách voucher đã lưu');
        }
      }
    };

    fetchVouchers();
    fetchSavedVouchers();
  }, [token, user]);

  // Lưu voucher
  const handleSaveVoucher = (voucherId: string) => {
    const voucher = allVouchers.find((v) => v._id === voucherId);
    if (!voucher) return;
    setSavedVouchers((prev) => [...prev, voucher]);
    setAllVouchers((prev) => prev.filter((v) => v._id !== voucherId));
    setViewMode('saved'); // Chuyển tab sang "đã lưu"
    localStorage.setItem('voucherViewMode', 'saved');
  };

  // Sử dụng voucher
  const handleUseVoucher = (code: string) => {
    console.log('Use voucher:', code);
    // Gọi API apply voucher nếu cần
  };

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="space-y-6">
      {/* Tab */}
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

      {/* Danh sách */}
      {viewMode === 'all' ? (
        allVouchers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allVouchers.map((voucher) => (
              <VoucherCard
                key={voucher._id}
                voucher={voucher}
                isSaved={false}
                onSave={handleSaveVoucher}
                onUse={handleUseVoucher}
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Không có voucher nào</p>
        )
      ) : savedVouchers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedVouchers.map((voucher) => (
            <VoucherCard
              key={voucher._id}
              voucher={voucher}
              isSaved={true}
              onSave={handleSaveVoucher}
              onUse={handleUseVoucher}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">Bạn chưa lưu voucher nào</p>
      )}
    </div>
  );
};

export default VoucherForm;
