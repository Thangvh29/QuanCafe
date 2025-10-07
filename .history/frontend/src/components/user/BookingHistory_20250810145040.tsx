import React, { useEffect, useState } from 'react';
import axios from 'axios';
import type { Booking } from '../../types/types';

interface BookingHistoryProps {
  onCancel: (id: string) => Promise<void>;
}

const BookingHistory: React.FC<BookingHistoryProps> = ({ onCancel }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await axios.get('/api/user/booking/user', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setBookings(response.data.bookings || []);
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();

    // Cập nhật danh sách booking mỗi 5 phút để xóa booking hết giờ
    const interval = setInterval(fetchBookings, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const now = new Date();

  // Lọc booking đang hoạt động (dùng giờ về nếu có)
  const activeBookings = bookings.filter((booking) => {
    const bookingEndTime = booking.endBookingDateTime
      ? new Date(booking.endBookingDateTime)
      : new Date(new Date(booking.bookingDateTime).getTime() + 2 * 60 * 60 * 1000);
    return booking.status === 'confirmed' && now < bookingEndTime;
  });

  // Lọc lịch sử
  const pastBookings = bookings.filter((booking) => {
    const bookingEndTime = booking.endBookingDateTime
      ? new Date(booking.endBookingDateTime)
      : new Date(new Date(booking.bookingDateTime).getTime() + 2 * 60 * 60 * 1000);
    return booking.status !== 'confirmed' || now >= bookingEndTime;
  });

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      {/* Booking đang hoạt động */}
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Booking đang hoạt động</h2>
      {loading ? (
        <p className="text-gray-600">Đang tải...</p>
      ) : activeBookings.length === 0 ? (
        <p className="text-gray-500 text-center">Không có booking đang hoạt động.</p>
      ) : (
        <div className="space-y-4">
          {activeBookings.map((booking) => (
            <div key={booking._id} className="border rounded-lg p-4 bg-blue-50 shadow-sm">
              <p className="text-gray-700"><strong>Bàn:</strong> {(booking.tableId as any).tableNumber || 'Không xác định'}</p>
              <p className="text-gray-700"><strong>Số người:</strong> {booking.numberOfPeople}</p>
              <p className="text-gray-700"><strong>Giờ đến:</strong> {new Date(booking.bookingDateTime).toLocaleString('vi-VN')}</p>
              <p className="text-gray-700"><strong>Giờ về:</strong> {booking.endBookingDateTime ? new Date(booking.endBookingDateTime).toLocaleString('vi-VN') : 'Không có'}</p>
              <p className="text-gray-700"><strong>Tên:</strong> {booking.customerName || 'Không có'}</p>
              <p className="text-gray-700"><strong>Số điện thoại:</strong> {booking.phoneNumber || 'Không có'}</p>
              <p className="text-gray-700"><strong>Trạng thái:</strong> {booking.status}</p>
              <button
                onClick={() => onCancel(booking._id)}
                className="mt-3 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors duration-300"
              >
                Hủy đặt bàn
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Lịch sử đặt bàn */}
      <h2 className="text-2xl font-bold mb-4 mt-8 text-gray-800">Lịch sử đặt bàn</h2>
      {loading ? (
        <p className="text-gray-600">Đang tải...</p>
      ) : pastBookings.length === 0 ? (
        <p className="text-gray-500 text-center">Bạn chưa có lịch sử đặt bàn.</p>
      ) : (
        <div className="space-y-4">
          {pastBookings.map((booking) => (
            <div key={booking._id} className="border rounded-lg p-4 bg-gray-50 shadow-sm">
              <p className="text-gray-700"><strong>Bàn:</strong> {(booking.tableId as any).tableNumber || 'Không xác định'}</p>
              <p className="text-gray-700"><strong>Số người:</strong> {booking.numberOfPeople}</p>
              <p className="text-gray-700"><strong>Giờ đến:</strong> {new Date(booking.bookingDateTime).toLocaleString('vi-VN')}</p>
              <p className="text-gray-700"><strong>Giờ về:</strong> {booking.endBookingDateTime ? new Date(booking.endBookingDateTime).toLocaleString('vi-VN') : 'Không có'}</p>
              <p className="text-gray-700"><strong>Tên:</strong> {booking.customerName || 'Không có'}</p>
              <p className="text-gray-700"><strong>Số điện thoại:</strong> {booking.phoneNumber || 'Không có'}</p>
              <p className="text-gray-700"><strong>Trạng thái:</strong> {booking.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingHistory;
