import React from 'react';

interface VoucherCardProps {
  voucher: {
    _id: string;
    code: string;
    discountPercentage: number;
    expiryDate: string;
    conditions: string;
    isActive: boolean;
    isSaved?: boolean;
  };
  onSave: (id: string) => void;
  onUse: (code: string) => void;
}

const VoucherCard: React.FC<VoucherCardProps> = ({ voucher, onSave, onUse }) => {
  return (
    <div className="border rounded-lg p-4 shadow-sm bg-white">
      <h3 className="font-bold">{voucher.code}</h3>
      <p>Giảm {voucher.discountPercentage}%</p>
      <p>HSD: {new Date(voucher.expiryDate).toLocaleDateString()}</p>
      <p>{voucher.conditions}</p>
      {voucher.isSaved ? (
        <button
          className="mt-2 bg-green-500 text-white px-3 py-1 rounded"
          onClick={() => onUse(voucher.code)}
        >
          Dùng ngay
        </button>
      ) : (
        <button
          className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
          onClick={() => onSave(voucher._id)}
        >
          Lưu
        </button>
      )}
    </div>
  );
};

export default VoucherCard;
