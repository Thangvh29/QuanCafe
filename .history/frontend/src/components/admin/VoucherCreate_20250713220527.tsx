import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface VoucherCreateProps {
  onSubmitSuccess: () => void;
  onClose: () => void;
}

const VoucherCreate: React.FC<VoucherCreateProps> = ({ onSubmitSuccess, onClose }) => {
  const [formData, setFormData] = useState({
    discountPercentage: '',
    expiryDate: '',
    conditions: '',
    code: '',
    maxDiscountAmount: '',
    minOrderAmount: '',
    usageLimit: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Validate các trường bắt buộc
      if (!formData.discountPercentage || !formData.expiryDate || !formData.conditions || !formData.code) {
        toast.error('Vui lòng điền đầy đủ các trường bắt buộc');
        return;
      }
      if (!/^[A-Z0-9]{6,10}$/.test(formData.code)) {
        toast.error('Mã voucher phải từ 6-10 ký tự chữ hoa hoặc số');
        return;
      }
      const discountPercentage = parseFloat(formData.discountPercentage);
      if (isNaN(discountPercentage) || discountPercentage < 0 || discountPercentage > 100) {
        toast.error('Phần trăm giảm giá phải từ 0 đến 100');
        return;
      }
      const maxDiscountAmount = formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : undefined;
      if (maxDiscountAmount && maxDiscountAmount < 0) {
        toast.error('Số tiền giảm tối đa phải không âm');
        return;
      }
      const minOrderAmount = formData.minOrderAmount ? parseFloat(formData.minOrderAmount) : undefined;
      if (minOrderAmount && minOrderAmount < 0) {
        toast.error('Số tiền đơn hàng tối thiểu phải không âm');
        return;
      }
      const usageLimit = formData.usageLimit ? parseInt(formData.usageLimit) : undefined;
      if (usageLimit && usageLimit < 1) {
        toast.error('Giới hạn sử dụng phải lớn hơn 0');
        return;
      }

      await axios.post(
        '/api/admin/vouchers',
        {
          discountPercentage,
          expiryDate: formData.expiryDate,
          conditions: formData.conditions,
          code: formData.code,
          maxDiscountAmount,
          minOrderAmount,
          usageLimit,
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success('Thêm voucher thành công');
      setFormData({
        discountPercentage: '',
        expiryDate: '',
        conditions: '',
        code: '',
        maxDiscountAmount: '',
        minOrderAmount: '',
        usageLimit: '',
      });
      onSubmitSuccess();
      onClose();
    } catch (error: any) {
      toast.error(`Lỗi khi thêm voucher: ${error.response?.data?.message || (error as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">🎟️ Thêm Voucher Mới</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phần trăm giảm giá *</label>
          <input
            type="number"
            value={formData.discountPercentage}
            onChange={(e) => setFormData({ ...formData, discountPercentage: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập % giảm giá (0-100)"
            required
            min="0"
            max="100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ngày hết hạn *</label>
          <input
            type="datetime-local"
            value={formData.expiryDate}
            onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Điều kiện áp dụng *</label>
          <textarea
            value={formData.conditions}
            onChange={(e) => setFormData({ ...formData, conditions: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập điều kiện (ví dụ: Áp dụng cho đơn từ 100k)"
            rows={3}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mã Voucher *</label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập mã (6-10 ký tự chữ hoa/số)"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số tiền giảm tối đa</label>
          <input
            type="number"
            value={formData.maxDiscountAmount}
            onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập số tiền (đ)"
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số tiền đơn tối thiểu</label>
          <input
            type="number"
            value={formData.minOrderAmount}
            onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập số tiền (đ)"
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Giới hạn sử dụng</label>
          <input
            type="number"
            value={formData.usageLimit}
            onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập số lần sử dụng"
            min="1"
          />
        </div>
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2 rounded-lg transition"
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : 'Thêm Voucher'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-5 py-2 rounded-lg transition"
            disabled={loading}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default VoucherCreate;