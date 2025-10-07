// VoucherPage.tsx (Frontend - Đã sửa endpoint và thêm log debug)
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import VoucherForm from '../../components/user/VoucherForm';

type Voucher = {
  _id: string;
  code: string;
  description?: string;
  discountPercentage?: number;
  expiryDate?: string;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  [k: string]: any;
};

const VoucherPage: React.FC = () => {
  const { token, role } = useAuth();
  const isAuthenticated = !!token && role !== 'guest';

  const [savedVouchers, setSavedVouchers] = useState<Voucher[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [errorSaved, setErrorSaved] = useState<string | null>(null);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!isAuthenticated) {
        setSavedVouchers([]);
        return;
      }
      setLoadingSaved(true);
      setErrorSaved(null);
      try {
        const res = await axios.get('/api/user/voucher/saved-vouchers', {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('Fetched saved vouchers from API:', res.data); // Thêm log debug để check response
        setSavedVouchers(res.data.vouchers || []);
      } catch (err: any) {
        console.error('Lỗi khi lấy voucher đã lưu', err);
        setErrorSaved(err?.response?.data?.message || 'Lỗi khi lấy voucher đã lưu');
      } finally {
        setLoadingSaved(false);
      }
    };

    fetchSaved();
  }, [isAuthenticated, token]);

  const handleVoucherSaved = (voucher: Voucher) => {
    setSavedVouchers(prev => {
      if (prev.find(v => v._id === voucher._id)) return prev;
      return [...prev, voucher];
    });
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">Voucher</h1>

      {isAuthenticated ? (
        <>
          <p className="text-gray-500">Chọn và lưu voucher để sử dụng cho đơn hàng của bạn</p>

          <div>
            <h2 className="text-lg font-semibold mb-2">Voucher đã lưu</h2>

            {loadingSaved ? (
              <div>Đang tải voucher đã lưu...</div>
            ) : errorSaved ? (
              <div className="text-red-500">{errorSaved}</div>
            ) : savedVouchers.length === 0 ? (
              <div className="text-gray-500">Bạn chưa lưu voucher nào.</div>
            ) : (
              <ul className="list-disc ml-5">
                {savedVouchers.map(v => (
                  <li key={v._id}>
                    <strong>{v.code}</strong>
                    {v.description ? ` - ${v.description}` : ''}
                    {v.expiryDate ? ` (hết hạn: ${new Date(v.expiryDate).toLocaleDateString()})` : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4">
            <VoucherForm onVoucherSaved={handleVoucherSaved} />
          </div>
        </>
      ) : (
        <div className="text-red-500">
          Vui lòng <Link to="/login" className="text-amber-600 underline">đăng nhập</Link> để lưu và sử dụng voucher.
        </div>
      )}
    </div>
  );
};

export default VoucherPage;