import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import BookingActions from './BookingActions';

interface Booking {
  _id: string;
  tableId: { tableNumber: number; seatCount: number; status: string };
  seatCount: number;
  numberOfPeople: number;
  bookingDateTime: string;
  arrivalTime: string | null;
  customerName: string;
  phoneNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

interface BookingListProps {
  isHistory: boolean;
  onAction: () => void;
}

const BookingList: React.FC<BookingListProps> = ({ isHistory, onAction }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const endpoint = isHistory ? '/api/admin/booking/bookings/history' : '/api/admin/booking/bookings';
        const response = await axios.get(endpoint, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setBookings(response.data.bookings || response.data);
      } catch (error) {
        toast.error(`Lỗi khi lấy danh sách booking: ${(error as Error).message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [isHistory]);

  if (loading) return <div className="text-center py-4">Đang tải...</div>;

  return (
    <div className="overflow-x-auto mb-6">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Số Bàn</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Số Ghế</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Số Người</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Thời Gian Đặt</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Thời Gian Đến</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Tên Khách</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">SĐT</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Trạng Thái</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Hành Động</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {bookings.map((booking) => (
            <tr key={booking._id}>
              <td className="px-4 py-2 text-sm text-gray-900">{booking.tableId.tableNumber}</td>
              <td className="px-4 py-2 text-sm text-gray-900">{booking.seatCount}</td>
              <td className="px-4 py-2 text-sm text-gray-900">{booking.numberOfPeople}</td>
              <td className="px-4 py-2 text-sm text-gray-900">{new Date(booking.bookingDateTime).toLocaleString()}</td>
              <td className="px-4 py-2 text-sm text-gray-900">
                {booking.arrivalTime ? new Date(booking.arrivalTime).toLocaleString() : 'Chưa đến'}
              </td>
              <td className="px-4 py-2 text-sm text-gray-900">{booking.customerName}</td>
              <td className="px-4 py-2 text-sm text-gray-900">{booking.phoneNumber}</td>
              <td className="px-4 py-2 text-sm text-gray-900">{booking.status}</td>
              <td className="px-4 py-2 text-sm text-gray-900">
                <BookingActions bookingId={booking._id} status={booking.status} onAction={onAction} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BookingList;