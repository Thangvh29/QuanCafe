import React from 'react';
import axios from 'axios';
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

  return (
    <div className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">{voucher.code}</h3>
        <p className="text-sm text-gray-500">Giảm {voucher.discountPercentage}%</p>
        <p className="text-sm text-gray-500">{voucher.conditions}</p>
        <p className="text-sm text-gray-400">
          Hết hạn: {new Date(voucher.expiryDate).toLocaleDateString()}
        </p>
        {voucher.minOrderAmount && (
          <p className="text-sm text-gray-400">Đơn tối thiểu: {voucher.minOrderAmount.toLocaleString()} VND</p>
        )}
        {voucher.maxDiscountAmount && (
          <p className="text-sm text-gray-400">Giảm tối đa: {voucher.maxDiscountAmount.toLocaleString()} VND</p>
        )}
      </div>
      <div>
        {token ? (
          isSaved ? (
            <button
              className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition"
              onClick={handleUse}
            >
              Sử dụng
            </button>
          ) : (
            <button
              className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition"
              onClick={handleSave}
            >
              Lưu
            </button>
          )
        ) : (
          <p className="text-red-500 text-sm">Đăng nhập để lưu</p>
        )}
      </div>
    </div>
  );
};

export default VoucherCard;