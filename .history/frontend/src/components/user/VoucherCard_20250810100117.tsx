import React from 'react';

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
}

const VoucherCard: React.FC<Props> = ({ voucher, isSaved, onSave, onUse }) => {
  return (
    <div className="border rounded-lg p-4 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold">{voucher.code}</h3>
        <p>Giảm {voucher.discountPercentage}%</p>
        {voucher.maxDiscountAmount && (
          <p>Giảm tối đa: {voucher.maxDiscountAmount.toLocaleString()} VND</p>
        )}
        {voucher.minOrderAmount && (
          <p>Đơn tối thiểu: {voucher.minOrderAmount.toLocaleString()} VND</p>
        )}
        <p>Hết hạn: {new Date(voucher.expiryDate).toLocaleDateString()}</p>
        <p className="text-gray-500">{voucher.conditions}</p>
      </div>

      <div className="mt-4 flex gap-2">
        {!isSaved && (
          <button
            onClick={() => onSave(voucher._id)}
            className="flex-1 bg-blue-500 text-white px-3 py-2 rounded"
          >
            Lưu
          </button>
        )}
        <button
          onClick={() => onUse(voucher.code)}
          className="flex-1 bg-green-500 text-white px-3 py-2 rounded"
        >
          Dùng
        </button>
      </div>
    </div>
  );
};

export default VoucherCard;
