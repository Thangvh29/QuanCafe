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
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const endpoint = isHistory
          ? '/api/admin/booking/bookings/history'
          : '/api/admin/booking/bookings';
        console.log(`Fetching bookings from: ${endpoint}`);
        const response = await axios.get(endpoint, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        console.log('API response:', response.data);
        setBookings(response.data.bookings || response.data);
      } catch (error) {
        console.error('Error fetching bookings:', error);
        toast.error(`Lỗi khi lấy danh sách booking: ${(error as Error).message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [isHistory]);

  const filteredBookings = bookings.filter(
    (booking) =>
      (booking.customerName.toLowerCase().includes(search.toLowerCase()) ||
        booking.tableId.tableNumber.toString().includes(search)) &&
      (statusFilter ? booking.status === statusFilter : true)
  );

  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) return <div className="text-center py-4">Đang tải...</div>;

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">
        {isHistory ? 'Lịch sử đặt chỗ' : 'Đặt chỗ hôm nay'}
      </h2>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên khách hoặc số bàn"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Đang chờ</option>
          <option value="confirmed">Đã duyệt</option>
          <option value="cancelled">Đã hủy</option>
          <option value="completed">Hoàn thành</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Số Bàn</th>
              <th className="p-3 border-b">Số Ghế</th>
              <th className="p-3 border-b">Số Người</th>
              <th className="p-3 border-b">Thời Gian Đặt</th>
              <th className="p-3 border-b">Thời Gian Đến</th>
              <th className="p-3 border-b">Tên Khách</th>
              <th className="p-3 border-b">SĐT</th>
              <th className="p-3 border-b">Trạng Thái</th>
              <th className="p-3 border-b">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedBookings.length > 0 ? (
              paginatedBookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{booking.tableId.tableNumber}</td>
                  <td className="p-3 border-b">{booking.seatCount}</td>
                  <td className="p-3 border-b">{booking.numberOfPeople}</td>
                  <td className="p-3 border-b">{new Date(booking.bookingDateTime).toLocaleString()}</td>
                  <td className="p-3 border-b">
                    {booking.arrivalTime ? new Date(booking.arrivalTime).toLocaleString() : 'Chưa đến'}
                  </td>
                  <td className="p-3 border-b">{booking.customerName}</td>
                  <td className="p-3 border-b">{booking.phoneNumber}</td>
                  <td className="p-3 border-b capitalize">{booking.status}</td>
                  <td className="p-3 border-b">
                    <BookingActions bookingId={booking._id} status={booking.status} onAction={onAction} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="p-3 text-center text-gray-500 border-b">
                  Không có đặt chỗ để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-center gap-2 mt-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Trước
        </button>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage * itemsPerPage >= filteredBookings.length}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export default BookingList;