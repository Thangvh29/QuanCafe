import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import axios from 'axios';
import AvailableTables from '../../components/user/AvailableTables';
import BookingForm from '../../components/user/BookingForm';
import BookingHistory from '../../components/user/BookingHistory';
import type { Table, Booking } from '../../types/types';

const BookingPage: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [tables, setTables] = useState<Table[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [tableStats, setTableStats] = useState<{ available: number; booked: number }>({ available: 0, booked: 0 });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Chuyển hướng nếu không phải user
  useEffect(() => {
    if (role !== 'user') {
      console.log('Redirecting to /login, role:', role);
      navigate('/login');
    }
  }, [role, navigate]);

  const getAuthToken = () => localStorage.getItem('token') || '';

  // Lấy lịch sử đặt bàn
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        console.log('Fetching bookings...');
        const response = await axios.get('/api/user/booking/user', {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        console.log('Bookings response:', response.data);
        setBookings(response.data.bookings);
      } catch (err: any) {
        console.error('Error fetching bookings:', err);
        setError(err.response?.data?.message || 'Không thể tải lịch sử đặt bàn.');
      } finally {
        setLoading(false);
      }
    };
    if (role === 'user') {
      fetchBookings();
    }
  }, [role]);

  const handleSelectTable = (tableId: string) => {
    console.log('Selected table:', tableId);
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
      console.log('Submitting booking:', data);
      const response = await axios.post('/api/user/booking', data, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      console.log('Booking response:', response.data);
      setBookings([...bookings, response.data.booking]);
      setSelectedTableId(null);
      alert('Đặt bàn thành công!');
    } catch (err: any) {
      console.error('Error submitting booking:', err);
      const errorMessage = err.response?.data?.message || 'Đặt bàn thất bại.';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const handleCancelBooking = async (id: string) => {
    try {
      console.log('Cancelling booking:', id);
      const response = await axios.put(`/api/user/booking/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      console.log('Cancel response:', response.data);
      setBookings(bookings.map((b) => (b._id === id ? response.data.booking : b)));
      alert('Hủy đặt bàn thành công!');
    } catch (err: any) {
      console.error('Error cancelling booking:', err);
      setError(err.response?.data?.message || 'Hủy đặt bàn thất bại.');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Quản lý đặt bàn</h1>
        <div className="text-center">
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Quản lý đặt bàn</h1>

      <div className="bg-gray-100 p-4 mb-6 rounded-lg shadow-sm">
        <h3 className="font-bold text-gray-800 mb-2">Thông tin thống kê</h3>
        <p className="text-gray-600">Số bàn khả dụng: {tableStats.available}</p>
        <p className="text-gray-600">Số bàn đã đặt: {tableStats.booked}</p>
        <p className="text-gray-600">Bàn đã chọn: {selectedTableId || 'Chưa chọn'}</p>
        <p className="text-gray-600">Token: {getAuthToken() ? 'Có' : 'Không'}</p>
        <p className="text-gray-600">Vai trò: {role}</p>
      </div>

      {error && (
        <p className="text-red-500 mb-6 bg-red-100 p-3 rounded-lg">{error}</p>
      )}

      <div className="flex flex-col lg:flex-row lg:space-x-6 space-y-6 lg:space-y-0">
        <div className="w-full lg:w-1/2">
          <BookingForm
            selectedTableId={selectedTableId}
            onSubmit={handleBookingSubmit}
            onTablesUpdate={setTables}
            onTableStatsUpdate={setTableStats}
          />
          <AvailableTables tables={tables} onSelectTable={handleSelectTable} />
        </div>
        <div className="w-full lg:w-1/2">
          <BookingHistory bookings={bookings} onCancel={handleCancelBooking} />
        </div>
      </div>
    </div>
  );
};

export default BookingPage;