import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const GuestCancelShipForm: React.FC = () => {
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) {
      setError('Vui lòng nhập Order ID.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await axios.put(`${BASE_URL}/api/guest/ship/cancel`, { orderId });
      setSuccessMessage('Hủy đơn hàng thành công!');
      setOrderId('');
      toast.success('Hủy đơn hàng thành công!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi hủy đơn hàng.');
      toast.error(err.response?.data?.message || 'Lỗi khi hủy đơn hàng.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Hủy đơn hàng</h2>
      {successMessage && <p className="text-green-500 bg-green-100 p-2 rounded mb-4">{successMessage}</p>}
      {error && <p className="text-red-500 bg-red-100 p-2 rounded mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Order ID</label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Nhập Order ID (từ email hoặc xác nhận)"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-gray-400"
        >
          {loading ? 'Đang hủy...' : 'Hủy đơn hàng'}
        </button>
      </form>
    </div>
  );
};

export default GuestCancelShipForm;