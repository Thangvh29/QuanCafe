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

// Lấy viewMode từ localStorage ngay lập tức
const getInitialViewMode = (): 'all' | 'saved' => {
  const stored = localStorage.getItem('voucherViewMode');
  if (stored === 'all' || stored === 'saved') return stored;
  return 'all';
};

const VoucherForm: React.FC = () => {
  const { token, role } = useAuth() as { token?: string; role?: string }; // sửa nếu useAuth trả khác
  const isAuthenticated = !!token;
  const isUserRole = role === 'user';

  const [viewMode, setViewMode] = useState<'all' | 'saved'>(getInitialViewMode);
  const [allVouchers, setAllVouchers] = useState<Voucher[]>([]);
  const [savedVouchers, setSavedVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // lưu viewMode
  useEffect(() => {
    try {
      localStorage.setItem('voucherViewMode', viewMode);
    } catch {
      // ignore localStorage errors in private mode etc.
    }
  }, [viewMode]);

  // Fetch: chỉ fetch loại dữ liệu cần thiết tùy viewMode
  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        if (viewMode === 'all') {
          const res = await axios.get('/api/user/voucher', {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          });
          if (!cancelled) setAllVouchers(res.data.vouchers || []);
        } else {
          // viewMode === 'saved'
          if (!isAuthenticated || !isUserRole) {
            // Không có quyền xem saved-vouchers: clear list
            if (!cancelled) setSavedVouchers([]);
          } else {
            const res = await axios.get('/api/user/voucher/saved-vouchers', {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (!cancelled) setSavedVouchers(res.data.vouchers || []);
          }
        }
      } catch (err) {
        console.error('Fetch voucher error:', err);
        if (!cancelled) setError('Lỗi khi lấy danh sách voucher');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [viewMode, token, isAuthenticated, isUserRole]);

  // Save voucher (gọi API backend) - chỉ thực hiện khi isUserRole true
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

      // cập nhật UI local: chuyển voucher từ all -> saved
      setAllVouchers((prev) => prev.filter((v) => v._id !== voucherId));
      const justSaved = allVouchers.find((v) => v._id === voucherId);
      if (justSaved) {
        setSavedVouchers((prev) => {
          // tránh duplicate
          if (prev.find((p) => p._id === justSaved._id)) return prev;
          return [...prev, justSaved];
        });
      }
      setViewMode('saved');
      setError(null);
    } catch (err) {
      console.error('Save voucher error:', err);
      setError('Lưu voucher thất bại. Vui lòng thử lại.');
    }
  };

  // Use voucher (ví dụ: chỉ console.log hoặc gọi API) - chỉ user mới dùng
  const handleUseVoucher = async (code: string) => {
    if (!isAuthenticated) {
      setError('Vui lòng đăng nhập để sử dụng voucher.');
      return;
    }
    if (!isUserRole) {
      setError('Chỉ tài khoản user mới được sử dụng voucher.');
      return;
    }
    // TODO: gọi API dùng voucher nếu cần.
    console.log('Sử dụng voucher', code);
    setError(null);
  };

  // UI
  return (
    <div className="space-y-6">
      {/* Thông báo quyền */}
      {!isAuthenticated ? (
        <div className="text-sm text-red-600">Đăng nhập để lưu và sử dụng voucher.</div>
      ) : !isUserRole ? (
        <div className="text-sm text-amber-700">
          Tài khoản của bạn không phải dạng <strong>user</strong> — không thể lưu/dùng voucher.
        </div>
      ) : null}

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

      {/* Error */}
      {error && <div className="text-red-500 text-sm">{error}</div>}

      {/* List */}
      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : viewMode === 'all' ? (
        allVouchers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allVouchers.map((voucher) => (
              <VoucherCard
                key={voucher._id}
                voucher={voucher}
                isSaved={false}
                onSave={handleSaveVoucher}
                onUse={handleUseVoucher}
                canSave={isAuthenticated && isUserRole}
                canUse={isAuthenticated && isUserRole}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Không có voucher nào.</p>
        )
      ) : savedVouchers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {savedVouchers.map((voucher) => (
            <VoucherCard
              key={voucher._id}
              voucher={voucher}
              isSaved={true}
              onSave={handleSaveVoucher} // mặc dù isSaved, onSave không dùng
              onUse={handleUseVoucher}
              canSave={isAuthenticated && isUserRole}
              canUse={isAuthenticated && isUserRole}
              isAuthenticated={isAuthenticated}
            />
          ))}
        </div>
      ) : (
        <p className="text-gray-500">
          {isAuthenticated && isUserRole ? 'Bạn chưa lưu voucher nào.' : 'Không có voucher đã lưu.'}
        </p>
      )}
    </div>
  );
};

export default VoucherForm;
