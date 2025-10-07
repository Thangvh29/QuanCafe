```typescript
import React, { useState, useEffect } from 'react';
import AvailableTables from '../../components/user/AvailableTables';
import BookingForm from '../../components/user/BookingForm';
import BookingHistory from '../../components/user/BookingHistory';
import { getAvailableTables, createBooking, getUserBookings, cancelBooking } from '../../utils/api';
import { Table, Booking } from '../../types';

const BookingPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [numberOfPeople, setNumberOfPeople] = useState<number | null>(null);
  const [bookingDateTime, setBookingDateTime] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Lấy danh sách bàn khả dụng
  useEffect(() => {
    const fetchTables = async () => {
      try {
        const tables = await getAvailableTables(numberOfPeople || undefined, bookingDateTime || undefined);
        setTables(tables);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      }
    };
    fetchTables();
  }, [numberOfPeople, bookingDateTime]);

  // Lấy lịch sử đặt bàn
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const bookings = await getUserBookings();
        setBookings(bookings);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải lịch sử đặt bàn.');
      }
    };
    fetchBookings();
  }, []);

  const handleSelectTable = (tableId: string) => {
    setSelectedTableId(tableId);
  };

  const handleBookingSubmit = async (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    customerName?: string;
    phoneNumber?: string;
  }) => {
    try {
      const newBooking = await createBooking(data);
      setBookings([newBooking, ...bookings]);
      setSelectedTableId(null);
      alert('Đặt bàn thành công!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  const handleCancelBooking = async (id: string) => {
    try {
      const updatedBooking = await cancelBooking(id);
      setBookings(bookings.map((b) => (b._id === id ? updatedBooking : b)));
      alert('Hủy đặt bàn thành công!');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Hủy đặt bàn thất bại.');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Quản lý đặt bàn</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="mb-4">
            <label className="block text-sm font-medium">Lọc theo số người</label>
            <input
              type="number"
              value={numberOfPeople || ''}
              onChange={(e) => setNumberOfPeople(Number(e.target.value) || null)}
              className="mt-1 p-2 w-full border rounded"
              min="1"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium">Lọc theo thời gian</label>
            <input
              type="datetime-local"
              value={bookingDateTime}
              onChange={(e) => setBookingDateTime(e.target.value)}
              className="mt-1 p-2 w-full border rounded"
            />
          </div>
          <AvailableTables tables={tables} onSelectTable={handleSelectTable} />
          <BookingForm selectedTableId={selectedTableId} onSubmit={handleBookingSubmit} />
        </div>
        <BookingHistory bookings={bookings} onCancel={handleCancelBooking} />
      </div>
    </div>
  );
};

export default BookingPage;
```