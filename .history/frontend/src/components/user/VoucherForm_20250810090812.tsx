import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthProvider';

type Voucher = {
  _id: string;
  code: string;
  description?: string;
  expiryDate?: string;
  minOrderAmount?: number;
  isActive?: boolean;
  [k: string]: any;
};

interface Props {
  onVoucherSaved: (voucher: Voucher) => void;
}

const VoucherForm: React.FC<Props> = ({ onVoucherSaved }) => {
  const { token } = useAuth();
  const [availableVouchers, setAvailableVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Lấy danh sách voucher có sẵn (public) — dựa vào controller getVouchers bạn có.
  useEffect(() => {
    const fetchAvailable = async () => {
      setError(null);
      try {
        const res = await axios.get('/api/vouchers?page=1&limit=50'); // controller trả { vouchers, pagination }
        setAvailableVouchers(res.data.vouchers || []);
      } catch (err: any) {
        console.error('Lỗi khi lấy danh sách voucher', err);
        setError(err?.response?.data?.message || 'Lỗi khi lấy voucher');
      }
    };
    fetchAvailable();
  }, []);

  const handleSave = async (voucherId: string) => {
    if (!token) {
      setError('Vui lòng đăng nhập để lưu voucher');
      return;
    }
    setSavingId(voucherId);
    setError(null);

    try {
      const res = await axios.post(
        '/api/user/voucher/save',
        { voucherId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // controller trả { message, voucher }
      const savedVoucher: Voucher = res.data.voucher;
      onVoucherSaved(savedVoucher);
    } catch (err: any) {
      console.error('Lỗi khi lưu voucher', err);
      const msg = err?.response?.data?.message;
      if (msg) setError(msg);
      else setError('Lỗi khi lưu voucher');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">Danh sách voucher</h2>

      {error && <div className="text-red-500">{error}</div>}

      {availableVouchers.length === 0 ? (
        <div className="text-gray-500">Không có voucher hiện có</div>
      ) : (
        <div className="grid gap-3">
          {availableVouchers.map(v => {
            const expired = v.expiryDate ? new Date(v.expiryDate) < new Date() : false;
            return (
              <div key={v._id} className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="font-semibold">{v.code}</div>
                  {v.description && <div className="text-sm text-gray-500">{v.description}</div>}
                  {v.minOrderAmount && <div className="text-xs text-gray-400">Tối thiểu: {v.minOrderAmount} VND</div>}
                  {v.expiryDate && <div className="text-xs text-gray-400">Hết hạn: {new Date(v.expiryDate).toLocaleDateString()}</div>}
                </div>

                <div>
                  <button
                    disabled={expired || savingId === v._id}
                    onClick={() => handleSave(v._id)}
                    className={`px-3 py-1 rounded text-white ${expired ? 'bg-gray-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'}`}
                  >
                    {savingId === v._id ? 'Đang lưu...' : (expired ? 'Đã hết hạn' : 'Lưu')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VoucherForm;
