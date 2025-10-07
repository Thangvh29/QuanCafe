// VoucherForm.tsx (Frontend - Thêm log debug để kiểm tra)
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
        console.log('Fetched all vouchers from API:', res.data); // Thêm log debug cho allVouchers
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
          const res = await axios.get('/api/user/voucher/saved-vouchers', {
            headers: { Authorization: `Bearer ${token}` },
          });
          console.log('Fetched saved vouchers from API in VoucherForm:', res.data); // Thêm log debug cho savedVouchers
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
    console.log('Use voucher:', code);
    // Logic gọi API /api/user/voucher/use
  };

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Tất cả voucher</h2>
        {allVouchers.length > 0 ? (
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
        )}
      </div>

      {token && (
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Voucher đã lưu</h2>
          {savedVouchers.length > 0 ? (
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
      )}
    </div>
  );
};

export default VoucherForm;