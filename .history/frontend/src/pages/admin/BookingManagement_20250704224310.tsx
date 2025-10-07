import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

// Interface cho Booking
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

// Component Sidebar
const AdminSidebarBooking: React.FC = () => {
  return (
    <div className="bg-gray-800 text-white w-64 space-y-6 py-7 px-2 h-screen fixed">
      <h2 className="text-2xl font-bold text-center">Admin</h2>
      <nav>
        <button
          onClick={() => setIsHistory(false)}
          className="block py-2.5 px-4 rounded hover:bg-gray-700 w-full text-left"
        >
          Danh Sách Đặt Chỗ
        </button>
        <button
          onClick={() => setIsHistory(true)}
          className="block py-2.5 px-4 rounded hover:bg-gray-700 w-full text-left"
        >
          Lịch Sử Đặt Chỗ
        </button>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="block py-2.5 px-4 rounded hover:bg-gray-700 w-full text-left"
        >
          Thêm Đặt Chỗ
        </button>
      </nav>
    </div>
  );
};

// Component Actions
const BookingActions: React.FC<{ bookingId: string; status: string; onAction: () => void }> = ({
  bookingId,
  status,
  onAction,
}) => {
  const handleConfirm = async () => {
    try {
      await axios.put(`/api/admin/bookings/${bookingId}/confirm`, {}, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Đã duyệt booking');
      onAction();
    } catch (error) {
      toast.error(`Lỗi khi duyệt booking: ${(error as Error).message}`);
    }
  };

  const handleCancel = async () => {
    try {
      await axios.put(`/api/admin/bookings/${bookingId}/cancel`, {}, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Đã hủy booking');
      onAction();
    } catch (error) {
      toast.error(`Lỗi khi hủy booking: ${(error as Error).message}`);
    }
  };

  return (
    <div className="space-x-2">
      {status === 'pending' && (
        <>
          <button
            onClick={handleConfirm}
            className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
          >
            Duyệt
          </button>
          <button
            onClick={handleCancel}
            className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Hủy
          </button>
        </>
      )}
      {(status === 'confirmed' || status === 'cancelled' || status === 'completed') && (
        <span className="text-gray-500">Đã xử lý</span>
      )}
    </div>
  );
};

const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isHistory, setIsHistory] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    tableNumber: '',
    seatCount: '',
    numberOfPeople: '',
    bookingDateTime: '',
    customerName: '',
    phoneNumber: '',
  });

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const endpoint = isHistory ? '/api/admin/bookings/history' : '/api/admin/bookings';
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

  const handleAction = () => {
    const fetchBookings = async () => {
      try {
        const endpoint = isHistory ? '/api/admin/bookings/history' : '/api/admin/bookings';
        const response = await axios.get(endpoint, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setBookings(response.data.bookings || response.data);
      } catch (error) {
        toast.error(`Lỗi khi lấy danh sách booking: ${(error as Error).message}`);
      }
    };
    fetchBookings();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/bookings', formData, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Thêm booking thành công');
      setShowAddForm(false);
      setFormData({
        tableNumber: '',
        seatCount: '',
        numberOfPeople: '',
        bookingDateTime: '',
        customerName: '',
        phoneNumber: '',
      });
      handleAction();
    } catch (error) {
      toast.error(`Lỗi khi thêm booking: ${(error as Error).message}`);
    }
  };

  if (loading) return <div className="text-center py-4">Đang tải...</div>;

  return (
    <div className="flex">
      <AdminSidebarBooking />
      <div className="ml-64 w-full p-6">
        <h2 className="text-2xl font-bold mb-6">Quản Lý Đặt Chỗ</h2>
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
                    <BookingActions
                      bookingId={booking._id}
                      status={booking.status}
                      onAction={handleAction}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showAddForm && (
          <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200 mt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Thêm Đặt Chỗ</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Số Bàn *</label>
                <input
                  type="number"
                  value={formData.tableNumber}
                  onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số Ghế *</label>
                <input
                  type="number"
                  value={formData.seatCount}
                  onChange={(e) => setFormData({ ...formData, seatCount: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số Người *</label>
                <input
                  type="number"
                  value={formData.numberOfPeople}
                  onChange={(e) => setFormData({ ...formData, numberOfPeople: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Thời Gian Đặt *</label>
                <input
                  type="datetime-local"
                  value={formData.bookingDateTime}
                  onChange={(e) => setFormData({ ...formData, bookingDateTime: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Tên Khách *</label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Số Điện Thoại *</label>
                <input
                  type="text"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  required
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-3">
                <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">
                  Thêm Đặt Chỗ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormData({
                      tableNumber: '',
                      seatCount: '',
                      numberOfPeople: '',
                      bookingDateTime: '',
                      customerName: '',
                      phoneNumber: '',
                    });
                  }}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingManagement;