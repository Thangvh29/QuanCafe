```typescript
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
    <div className="mb-6">
      <h2 className="text-2xl font-bold mb-4">Đặt bàn</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Số người</label>
          <input
            type="number"
            value={numberOfPeople}
            onChange={(e) => setNumberOfPeople(e.target.value)}
            className="mt-1 p-2 w-full border rounded"
            min="1"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Thời gian đặt</label>
          <input
            type="datetime-local"
            value={bookingDateTime}
            onChange={(e) => setBookingDateTime(e.target.value)}
            className="mt-1 p-2 w-full border rounded"
            min="2025-08-09T14:37"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Tên khách hàng (tùy chọn)</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="mt-1 p-2 w-full border rounded"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Số điện thoại (tùy chọn)</label>
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="mt-1 p-2 w-full border rounded"
            placeholder="0901234567"
          />
        </div>
        {error && <p className="text-red-500">{error}</p>}
        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          disabled={!selectedTableId}
        >
          Đặt bàn
        </button>
      </form>
    </div>
  );
};

export default BookingForm;
```