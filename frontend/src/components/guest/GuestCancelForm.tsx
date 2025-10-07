import React, { useState } from 'react';
import axios from 'axios';

const GuestCancelForm: React.FC = () => {
  const [bookingId, setBookingId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId) {
      setError('Vui lòng nhập Booking ID.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await axios.put(`/api/guest/bookings/cancel/${bookingId}`);
      setSuccessMessage('Hủy đặt bàn thành công!');
      setBookingId('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi hủy đặt bàn.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Hủy đặt bàn</h2>
      {successMessage && <p className="text-green-500 bg-green-100 p-2 rounded mb-4">{successMessage}</p>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Booking ID</label>
          <input
            type="text"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Nhập Booking ID (từ email hoặc xác nhận)"
            required
          />
        </div>
        {error && <p className="text-red-500 bg-red-100 p-2 rounded">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          {loading ? 'Đang hủy...' : 'Hủy đặt bàn'}
        </button>
      </form>
    </div>
  );
};

export default GuestCancelForm;