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
  const [numberOfPeople, setNumberOfPeople] = useState<number | null>(null);
  const [bookingDateTime, setBookingDateTime] = useState<string>('');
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

  // Debug: Kiểm tra component đã mount chưa
  useEffect(() => {
    console.log('BookingPage component mounted');
    console.log('Token:', getAuthToken());
    console.log('Role:', role);
    return () => console.log('BookingPage component unmounted');
  }, [role]);

  // Lấy danh sách bàn khả dụng
  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching tables with params:', { numberOfPeople, bookingDateTime });
        const response = await axios.get('/api/user/booking/tables', {
          params: {
            numberOfPeople: numberOfPeople || undefined,
            bookingDateTime: bookingDateTime || undefined,
          },
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        console.log('Tables response:', response.data);
        setTables(response.data.tables);
      } catch (err: any) {
        console.error('Error fetching tables:', err);
        const errorMessage = err.response?.data?.message || 'Không thể tải danh sách bàn.';
        setError(errorMessage);
        console.error('Detailed error:', {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
        });
      } finally {
        setLoading(false);
      }
    };
    if (role === 'user') {
      fetchTables();
    }
  }, [numberOfPeople, bookingDateTime, role]);

  // Lấy lịch sử đặt bàn
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        console.log('Fetching bookings...');
        const response = await axios.get('/api/user/booking/user', {
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        console.log('Bookings response:', response.data);
        setBookings(response.data.bookings);
      } catch (err: any) {
        console.error('Error fetching bookings:', err);
        const errorMessage = err.response?.data?.message || 'Không thể tải lịch sử đặt bàn.';
        setError(errorMessage);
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
      const errorMessage = err.response?.data?.message || 'Hủy đặt bàn thất bại.';
      setError(errorMessage);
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
        <h3 className="font-bold text-gray-800 mb-2">Thông tin Debug</h3>
        <p className="text-gray-600">Số bàn: {tables.length}</p>
        <p className="text-gray-600">Số đặt bàn: {bookings.length}</p>
        <p className="text-gray-600">Bàn đã chọn: {selectedTableId || 'Chưa chọn'}</p>
        <p className="text-gray-600">Token: {getAuthToken() ? 'Có' : 'Không'}</p>
        <p className="text-gray-600">Vai trò: {role}</p>
      </div>

      {error && (
        <p className="text-red-500 mb-6 bg-red-100 p-3 rounded-lg">{error}</p>
      )}

      <div className="flex flex-col lg:flex-row lg:space-x-6 space-y-6 lg:space-y-0">
        <div className="w-full lg:w-1/2">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo số người</label>
            <input
              type="number"
              value={numberOfPeople || ''}
              onChange={(e) => {
                const value = Number(e.target.value) || null;
                console.log('NumberOfPeople changed:', value);
                setNumberOfPeople(value);
              }}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="1"
              placeholder="Nhập số người"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Lọc theo thời gian</label>
            <input
              type="datetime-local"
              value={bookingDateTime}
              onChange={(e) => {
                console.log('BookingDateTime changed:', e.target.value);
                setBookingDateTime(e.target.value);
              }}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              min="2025-08-09T14:37"
            />
          </div>
          <AvailableTables tables={tables} onSelectTable={handleSelectTable} />
          <BookingForm selectedTableId={selectedTableId} onSubmit={handleBookingSubmit} />
        </div>
        <div className="w-full lg:w-1/2">
          <BookingHistory bookings={bookings} onCancel={handleCancelBooking} />
        </div>
      </div>
    </div>
  );
};

export default BookingPage;