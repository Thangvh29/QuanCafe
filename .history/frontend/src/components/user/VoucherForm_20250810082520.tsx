import React, { useState, useEffect } from 'react';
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

const VoucherForm: React.FC = () => {
  const { token, user } = useAuth();
  const [allVouchers, setAllVouchers] = useState<Voucher[]>([]);
  const [savedVouchers, setSavedVouchers] = useState<Voucher[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        const res = await axios.get('/api/user/voucher', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setAllVouchers(res.data.vouchers);
        setError(null);
      } catch (err: any) {
        console.error('Fetch vouchers error:', err);
        setError('Lỗi khi lấy danh sách voucher');
      }
    };

    const fetchSavedVouchers = async () => {
      if (token && user) {
        try {
          const res = await axios.get('/api/user/voucher/saved-vouchers', {  // Sửa URL ở đây: thêm /voucher/
            headers: { Authorization: `Bearer ${token}` },
          });
          setSavedVouchers(res.data.vouchers);
        } catch (err: any) {
          console.error('Fetch saved vouchers error:', err);
          setError('Lỗi khi lấy danh sách voucher đã lưu');
        }
      }
    };

    fetchVouchers();
    fetchSavedVouchers();
  }, [token, user]);

  const handleSaveVoucher = (voucherId: string) => {
    setSavedVouchers((prev) => [
      ...prev,
      allVouchers.find((v) => v._id === voucherId)!,
    ]);
    setAllVouchers((prev) => prev.filter((v) => v._id !== voucherId));
  };

  const handleUseVoucher = (code: string) => {
    // Logic sử dụng voucher (có thể mở modal nhập orderAmount hoặc redirect)
    console.log('Use voucher:', code);
    // Ví dụ: Có thể gọi API /api/user/voucher/use ở đây
  };

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Tất cả voucher</h2>
        <div className="space-y-4">
          {allVouchers.length > 0 ? (
            allVouchers.map((voucher) => (
              <VoucherCard
                key={voucher._id}
                voucher={voucher}
                isSaved={false}
                onSave={handleSaveVoucher}
                onUse={handleUseVoucher}
              />
            ))
          ) : (
            <p className="text-gray-500">Không có voucher nào</p>
          )}
        </div>
      </div>
      {token && (
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Voucher đã lưu</h2>
          <div className="space-y-4">
            {savedVouchers.length > 0 ? (
              savedVouchers.map((voucher) => (
                <VoucherCard
                  key={voucher._id}
                  voucher={voucher}
                  isSaved={true}
                  onSave={handleSaveVoucher}
                  onUse={handleUseVoucher}
                />
              ))
            ) : (
              <p className="text-gray-500">Bạn chưa lưu voucher nào</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VoucherForm;