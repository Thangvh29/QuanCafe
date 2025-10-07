import React from 'react';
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
}

interface Props {
  voucher: Voucher;
  isSaved: boolean;
  onSave: (id: string) => void;
  onUse: (code: string) => void;
  canSave: boolean;
  canUse: boolean;
  isAuthenticated: boolean;
}

const VoucherCard: React.FC<Props> = ({ voucher, isSaved, onSave, onUse, canSave, canUse, isAuthenticated }) => {
  const expired = new Date(voucher.expiryDate) < new Date();
  const daysLeft = Math.ceil((new Date(voucher.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <div className="bg-white border rounded-xl p-4 shadow-sm flex flex-col justify-between">
      <div>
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
      </div>

      <div className="mt-4">
        {!isAuthenticated ? (
          <p className="text-red-500 text-sm text-center">Đăng nhập để lưu</p>
        ) : isSaved ? (
          <button
            onClick={() => onUse(voucher.code)}
            disabled={expired || !canUse}
            className={`w-full py-2 rounded-lg font-semibold ${expired ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
          >
            Sử dụng
          </button>
        ) : (
          <button
            onClick={() => onSave(voucher._id)}
            disabled={expired || !canSave}
            className={`w-full py-2 rounded-lg font-semibold ${expired ? 'bg-gray-400 cursor-not-allowed' : 'bg-amber-600 text-white hover:bg-amber-700'}`}
          >
            {canSave ? 'Lưu voucher' : 'Không đủ quyền'}
          </button>
        )}
      </div>
    </div>
  );
};

export default VoucherCard;
