import React from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthProvider';
import { Tag, Calendar, Gift } from 'lucide-react';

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
  isSaved?: boolean; // Thêm thuộc tính này
}

interface VoucherCardProps {
  voucher: Voucher;
  isSaved: boolean;
  onSave: (voucherId: string) => void;
  onUse: (code: string) => void;
}

const VoucherCard: React.FC<VoucherCardProps> = ({ voucher, isSaved, onSave, onUse }) => {
  const { token } = useAuth();

  const handleSave = async () => {
    try {
      await axios.post(
        '/api/user/voucher/save',
        { voucherId: voucher._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onSave(voucher._id);
    } catch (err: any) {
      console.error('Save voucher error:', err);
    }
  };

  const handleUse = () => {
    onUse(voucher.code);
  };

  const expired = new Date(voucher.expiryDate) < new Date();
  const daysLeft = Math.ceil((new Date(voucher.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  // Sử dụng cả isSaved từ props và voucher.isSaved từ API
  const isVoucherSaved = isSaved || voucher.isSaved;

  return (
    <div className="bg-gradient-to-r from-amber-100 to-yellow-50 border border-amber-300 rounded-xl shadow hover:shadow-lg transition p-4 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gift className="text-amber-600" />
          <span className="font-bold text-lg">{voucher.code}</span>
        </div>
        {expired ? (
          <span className="bg-red-500 text-white px-2 py-0.5 text-xs rounded">Hết hạn</span>
        ) : daysLeft <= 3 ? (
          <span className="bg-orange-500 text-white px-2 py-0.5 text-xs rounded">Sắp hết hạn</span>
        ) : (
          <span className="bg-green-500 text-white px-2 py-0.5 text-xs rounded">Còn {daysLeft} ngày</span>
        )}
      </div>

      {/* Nội dung */}
      <div className="mt-3 space-y-1 text-sm text-gray-700">
        <div className="flex items-center gap-1">
          <Tag className="w-4 h-4 text-amber-600" />
          <span>Giảm {voucher.discountPercentage}%</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4 text-amber-600" />
          <span>Hết hạn: {new Date(voucher.expiryDate).toLocaleDateString()}</span>
        </div>
        <p className="text-xs text-gray-500">{voucher.conditions}</p>
        {voucher.minOrderAmount && (
          <p className="text-xs text-gray-500">Đơn tối thiểu: {voucher.minOrderAmount.toLocaleString()} VND</p>
        )}
        {voucher.maxDiscountAmount && (
          <p className="text-xs text-gray-500">Giảm tối đa: {voucher.maxDiscountAmount.toLocaleString()} VND</p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4">
        {token ? (
          isVoucherSaved ? (
            <button
              onClick={handleUse}
              disabled={expired}
              className={`w-full py-2 rounded-lg font-semibold ${
                expired
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              Sử dụng
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={expired}
              className={`w-full py-2 rounded-lg font-semibold ${
                expired
                  ? 'bg-gray-400 cursor-not-allowed text-white'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              Lưu voucher
            </button>
          )
        ) : (
          <p className="text-red-500 text-sm text-center">Đăng nhập để lưu</p>
        )}
      </div>
    </div>
  );
};

export default VoucherCard;