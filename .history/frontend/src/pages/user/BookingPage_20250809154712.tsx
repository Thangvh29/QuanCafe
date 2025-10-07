import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AvailableTables from '../../components/user/AvailableTables';
import BookingForm from '../../components/user/BookingForm';
import BookingHistory from '../../components/user/BookingHistory';
import type { Table, Booking } from '../../types/types';

const BookingPage: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [numberOfPeople, setNumberOfPeople] = useState<number | null>(null);
  const [bookingDateTime, setBookingDateTime] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getAuthToken = () => localStorage.getItem('token') || '';

  // Debug: Kiểm tra component đã mount chưa
  useEffect(() => {
    console.log('BookingPage component mounted');
    console.log('Token:', getAuthToken());
    return () => console.log('BookingPage component unmounted');
  }, []);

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
            bookingDateTime: bookingDateTime || undefined 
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
          data: err.response?.data
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchTables();
  }, [numberOfPeople, bookingDateTime]);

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
    
    fetchBookings();
  }, []);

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
      setBookings([response.data.booking, ...bookings]);
      setSelectedTableId(null);
      alert('Đặt bàn thành công!');
    } catch (err: any) {
      console.error('Error creating booking:', err);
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

  // Render loading state
  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">Quản lý đặt bàn</h1>
        <div className="text-center">
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Quản lý đặt bàn</h1>
      
      {/* Debug info */}
      <div className="bg-gray-100 p-4 mb-4 rounded">
        <h3 className="font-bold">Debug Info:</h3>
        <p>Tables count: {tables.length}</p>
        <p>Bookings count: {bookings.length}</p>
        <p>Selected table: {selectedTableId || 'None'}</p>
        <p>Token exists: {getAuthToken() ? 'Yes' : 'No'}</p>
      </div>
      
      {error && <p className="text-red-500 mb-4 bg-red-100 p-2 rounded">{error}</p>}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="mb-4">
            <label className="block text-sm font-medium">Lọc theo số người</label>
            <input
              type="number"
              value={numberOfPeople || ''}
              onChange={(e) => {
                const value = Number(e.target.value) || null;
                console.log('NumberOfPeople changed:', value);
                setNumberOfPeople(value);
              }}
              className="mt-1 p-2 w-full border rounded"
              min="1"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium">Lọc theo thời gian</label>
            <input
              type="datetime-local"
              value={bookingDateTime}
              onChange={(e) => {
                console.log('BookingDateTime changed:', e.target.value);
                setBookingDateTime(e.target.value);
              }}
              className="mt-1 p-2 w-full border rounded"
              min="2025-08-09T14:37"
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