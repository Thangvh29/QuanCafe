import React, { useState } from 'react';

interface BookingFormProps {
  selectedTableId: string | null;
  onSubmit: (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    customerName?: string;
    phoneNumber?: string;
  }) => Promise<void>;
}

const BookingForm: React.FC<BookingFormProps> = ({ selectedTableId, onSubmit }) => {
  const [numberOfPeople, setNumberOfPeople] = useState('');
  const [bookingDateTime, setBookingDateTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTableId) {
      setError('Vui lòng chọn một bàn.');
      return;
    }
    if (!numberOfPeople || !bookingDateTime) {
      setError('Vui lòng nhập số người và thời gian đặt.');
      return;
    }
    if (phoneNumber && !/^(\+?[0-9]{1,4})?[0-9]{9,12}$/.test(phoneNumber)) {
      setError('Số điện thoại không hợp lệ.');
      return;
    }
    try {
      await onSubmit({
        tableId: selectedTableId,
        numberOfPeople: Number(numberOfPeople),
        bookingDateTime,
        customerName: customerName || undefined,
        phoneNumber: phoneNumber || undefined,
      });
      setError(null);
      setNumberOfPeople('');
      setBookingDateTime('');
      setCustomerName('');
      setPhoneNumber('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  return (
    <div className="mb-6 bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Đặt bàn</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số người</label>
          <input
            type="number"
            value={numberOfPeople}
            onChange={(e) => setNumberOfPeople(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            min="1"
            placeholder="Nhập số người"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thời gian đặt</label>
          <input
            type="datetime-local"
            value={bookingDateTime}
            onChange={(e) => setBookingDateTime(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            min="2025-08-09T14:37"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tên khách hàng (tùy chọn)</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Nhập tên khách hàng"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại (tùy chọn)</label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="0901234567"
          />
        </div>
        {error && <p className="text-red-500 bg-red-100 p-2 rounded">{error}</p>}
        <button
          type="submit"
          className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors duration-300 disabled:bg-gray-400"
          disabled={!selectedTableId}
        >
          Đặt bàn
        </button>
      </form>
    </div>
  );
};

export default BookingForm;