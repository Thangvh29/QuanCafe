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
        const endpoint = isHistory
          ? '/api/admin/booking/bookings/history'
          : '/api/admin/booking/bookings';

        const response = await axios.get(endpoint, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });

        setBookings(response.data.bookings || response.data);
      } catch (error) {
        toast.error('Lỗi khi lấy danh sách đặt chỗ.');
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [isHistory]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500" />
        <span className="ml-3 text-gray-700">Đang tải dữ liệu...</span>
      </div>
    );

  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow p-4 border border-gray-200">
      <h2 className="text-lg font-semibold mb-4 text-gray-800">
        {isHistory ? 'Lịch sử đặt chỗ' : 'Danh sách đặt chỗ hôm nay'}
      </h2>
      <table className="min-w-[800px] w-full table-auto text-sm text-left text-gray-700">
        <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider">
          <tr>
            <th className="px-4 py-2">Bàn</th>
            <th className="px-4 py-2">Số ghế</th>
            <th className="px-4 py-2">Số người</th>
            <th className="px-4 py-2">Đặt lúc</th>
            <th className="px-4 py-2">Đến lúc</th>
            <th className="px-4 py-2">Khách</th>
            <th className="px-4 py-2">SĐT</th>
            <th className="px-4 py-2">Trạng thái</th>
            <th className="px-4 py-2">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {bookings.map((booking) => (
            <tr key={booking._id} className="hover:bg-gray-50">
              <td className="px-4 py-2">{booking.tableId.tableNumber}</td>
              <td className="px-4 py-2">{booking.seatCount}</td>
              <td className="px-4 py-2">{booking.numberOfPeople}</td>
              <td className="px-4 py-2">
                {new Date(booking.bookingDateTime).toLocaleString('vi-VN')}
              </td>
              <td className="px-4 py-2">
                {booking.arrivalTime
                  ? new Date(booking.arrivalTime).toLocaleString('vi-VN')
                  : 'Chưa đến'}
              </td>
              <td className="px-4 py-2">{booking.customerName}</td>
              <td className="px-4 py-2">{booking.phoneNumber}</td>
              <td className="px-4 py-2 capitalize">
                <span
                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    booking.status === 'confirmed'
                      ? 'bg-green-100 text-green-700'
                      : booking.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-700'
                      : booking.status === 'cancelled'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {booking.status}
                </span>
              </td>
              <td className="px-4 py-2">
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
