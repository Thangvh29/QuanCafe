import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthProvider';
import type { Table } from '../../types/types';

interface BookingFormProps {
  onSubmit: (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    endBookingDateTime: string;
    customerName: string;
    phoneNumber: string;
  }) => Promise<void>;
  onTablesUpdate: (tables: Table[]) => void;
}

const BookingForm: React.FC<BookingFormProps> = ({ onSubmit, onTablesUpdate }) => {
  const { user, token } = useAuth();
  const [numberOfPeople, setNumberOfPeople] = useState('');
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [leaveTime, setLeaveTime] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [activeBookings, setActiveBookings] = useState<any[]>([]); // Thêm để check booking active

  const getAuthToken = () => token || '';

  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = getAuthToken();
        if (!token) throw new Error('Vui lòng đăng nhập lại.');
        const response = await axios.get('/api/user/booking/tables', {
          params: { numberOfPeople: numberOfPeople ? Number(numberOfPeople) : undefined },
          headers: { Authorization: `Bearer ${token}` },
        });
        setTables(response.data.tables);
        onTablesUpdate(response.data.tables);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };

    const fetchActiveBookings = async () => {
      try {
        const res = await axios.get('/api/user/booking/active', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setActiveBookings(res.data.bookings);
      } catch (err) {
        console.error('Error fetching active bookings:', err);
      }
    };

    if (token) {
      fetchTables();
      fetchActiveBookings();
    }
  }, [numberOfPeople, token, onTablesUpdate]);

  useEffect(() => {
    const fetchAvailableTimes = async () => {
      if (!selectedTable) return;
      try {
        const token = getAuthToken();
        if (!token) throw new Error('Vui lòng đăng nhập lại.');
        const response = await axios.get(`/api/user/booking/tables/${selectedTable._id}/available-times`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableTimes(response.data.availableTimes);
        const dates = Array.from(
          new Set(response.data.availableTimes.map((time: string) => new Date(time).toISOString().split('T')[0]))
        );
        setAvailableDates(dates);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải thời gian khả dụng.');
      }
    };
    fetchAvailableTimes();
  }, [selectedTable]);

  const filteredTimes = availableTimes.filter((time) => {
    if (!selectedDate) return true;
    return new Date(time).toISOString().split('T')[0] === selectedDate;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable || !selectedTime || !leaveTime || !customerName || !phoneNumber) {
      setError('Vui lòng điền đầy đủ thông tin.');
      return;
    }
    try {
      await onSubmit({
        tableId: selectedTable._id,
        numberOfPeople: Number(numberOfPeople),
        bookingDateTime: selectedTime,
        endBookingDateTime: leaveTime,
        customerName,
        phoneNumber,
      });
      setSelectedTable(null);
      setSelectedDate('');
      setSelectedTime('');
      setLeaveTime('');
      setNumberOfPeople('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  if (activeBookings.length > 0) {
    return (
      <p className="text-gray-700">
        Bạn đã có {activeBookings.length} booking đang hoạt động. Không thể đặt thêm.
      </p>
    );
  }

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Đặt bàn</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
          <div
            key={table._id}
            className="bg-white rounded-lg shadow p-4 space-y-3 flex flex-col items-center"
          >
            {table.image && (
              <img
                src={table.image}
                alt={`Bàn ${table.tableNumber}`}
                className="w-full h-40 object-cover rounded"
              />
            )}
            <div className="text-center">
              <p className="font-bold text-lg">Bàn {table.tableNumber}</p>
              <p className="text-sm text-gray-500">Ghế: {table.seatCount}</p>
              <p className={`text-sm font-medium ${table.status === 'available' ? 'text-green-600' : table.status === 'occupied' ? 'text-red-600' : 'text-yellow-600'}`}>
                {table.status === 'available'
                  ? 'Trống'
                  : table.status === 'occupied'
                  ? `Đang phục vụ${table.qrScanLockUntil ? ` (khóa đến ${table.qrScanLockUntil.toLocaleString('vi-VN')})` : ''}`
                  : 'Đã đặt'}
              </p>
            </div>
            <button
              onClick={() => setSelectedTable(table)}
              className={`mt-2 px-4 py-2 rounded flex items-center gap-2 ${
                table.status === 'available' ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-gray-400 text-white cursor-not-allowed'
              }`}
              disabled={table.status !== 'available'}
            >
              Chọn bàn
            </button>
          </div>
        ))}
      </div>

      {selectedTable && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Thông tin đặt bàn - Bàn {selectedTable.tableNumber}</h3>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ngày</label>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full p-3 border rounded-lg"
                required
              >
                <option value="">Chọn ngày</option>
                {availableDates.map((date) => (
                  <option key={date} value={date}>
                    {new Date(date).toLocaleDateString('vi-VN')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Giờ đến</label>
              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full p-3 border rounded-lg"
                required
              >
                <option value="">Chọn giờ đến</option>
                {filteredTimes.map((time) => (
                  <option key={time} value={time}>
                    {new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Giờ về</label>
              <select
                value={leaveTime}
                onChange={(e) => setLeaveTime(e.target.value)}
                className="w-full p-3 border rounded-lg"
                required
                disabled={!selectedTime}
              >
                <option value="">Chọn giờ về</option>
                {filteredTimes
                  .filter((time) => !selectedTime || new Date(time) > new Date(selectedTime))
                  .map((time) => (
                    <option key={time} value={time}>
                      {new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số người</label>
              <input
                type="number"
                value={numberOfPeople}
                onChange={(e) => setNumberOfPeople(e.target.value)}
                className="w-full p-3 border rounded-lg"
                min="1"
                max={selectedTable.seatCount}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên khách hàng</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full p-3 border rounded-lg"
                placeholder="Nhập tên khách hàng"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full p-3 border rounded-lg"
                placeholder="0901234567"
                required
              />
            </div>
            {error && <p className="text-red-500 bg-red-100 p-2 rounded">{error}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedTable(null)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Đặt bàn
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default BookingForm;