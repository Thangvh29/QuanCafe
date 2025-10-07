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
  const { user } = useAuth();
  const [numberOfPeople, setNumberOfPeople] = useState('');
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [leaveTime, setLeaveTime] = useState(''); // thêm state giờ về
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);

  const getAuthToken = () => localStorage.getItem('token') || '';

  const fetchTables = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getAuthToken();
      if (!token) {
        setError('Vui lòng đăng nhập lại để tiếp tục.');
        return;
      }
      const response = await axios.get('/api/user/booking/tables', {
        params: { numberOfPeople: numberOfPeople ? Number(numberOfPeople) : undefined },
        headers: { Authorization: `Bearer ${token}` },
      });
      setTables(response.data.tables);
      onTablesUpdate(response.data.tables);
    } catch (err: any) {
      setError(
        err.response?.status === 403
          ? 'Không có quyền truy cập. Vui lòng kiểm tra tài khoản hoặc đăng nhập lại.'
          : err.response?.data?.message || 'Không thể tải danh sách bàn.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
    const interval = setInterval(fetchTables, 30000); // Polling every 30s for real-time update
    return () => clearInterval(interval);
  }, [numberOfPeople, onTablesUpdate]);

  useEffect(() => {
    const fetchAvailableTimes = async () => {
      if (!selectedTable) return;
      try {
        const token = getAuthToken();
        if (!token) {
          setError('Vui lòng đăng nhập lại để tiếp tục.');
          return;
        }
        const response = await axios.get(`/api/user/booking/tables/${selectedTable._id}/available-times`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableTimes(response.data.availableTimes);
        const dates = Array.from(
          new Set(
            response.data.availableTimes.map((time: string) =>
              new Date(time).toISOString().split('T')[0]
            )
          )
        );
        setAvailableDates(dates);
      } catch (err: any) {
        setError(
          err.response?.status === 403
            ? 'Không có quyền truy cập. Vui lòng kiểm tra tài khoản hoặc đăng nhập lại.'
            : err.response?.data?.message || 'Không thể tải thời gian khả dụng.'
        );
      }
    };
    fetchAvailableTimes();
  }, [selectedTable]);

  const filteredTimes = availableTimes.filter(
    (time) => new Date(time).toISOString().split('T')[0] === selectedDate
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable) {
      setError('Vui lòng chọn một bàn.');
      return;
    }
    if (!numberOfPeople || !selectedDate || !selectedTime || !leaveTime) {
      setError('Vui lòng nhập số người, ngày, giờ đến và giờ về.');
      return;
    }
    if (!/^(\+?[0-9]{1,4})?[0-9]{9,12}$/.test(phoneNumber)) {
      setError('Số điện thoại không hợp lệ.');
      return;
    }
    try {
      const bookingDateTime = new Date(`${selectedDate}T${selectedTime.split('T')[1]}`).toISOString();
      const endBookingDateTime = new Date(`${selectedDate}T${leaveTime.split('T')[1]}`).toISOString();

      await onSubmit({
        tableId: selectedTable._id,
        numberOfPeople: Number(numberOfPeople),
        bookingDateTime,
        endBookingDateTime, // gửi giờ về
        customerName,
        phoneNumber,
      });

      setError(null);
      setSelectedTable(null);
      setSelectedDate('');
      setSelectedTime('');
      setLeaveTime('');
      setCustomerName(user?.name || '');
      setPhoneNumber(user?.phone || '');
      fetchTables(); // Re-fetch sau khi submit để update status
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'Trống';
      case 'occupied': return 'Đang phục vụ';
      case 'booked': return 'Đã booking';
      default: return 'Không xác định';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Tìm kiếm và đặt bàn</h2>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Số người</label>
        <input
          type="number"
          value={numberOfPeople}
          onChange={(e) => setNumberOfPeople(e.target.value)}
          className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          min="1"
        />
      </div>
      {loading ? (
        <p className="text-gray-600">Đang tải...</p>
      ) : error ? (
        <p className="text-red-500 bg-red-100 p-2 rounded">{error}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {tables.map((table) => (
            <div
              key={table._id}
              className={`border p-4 rounded ${
                table.status === 'available' ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed opacity-50'
              }`}
              onClick={() => table.status === 'available' ? setSelectedTable(table) : null}
            >
              <h3 className="font-bold">Bàn {table.tableNumber}</h3>
              <p>Số chỗ: {table.seatCount}</p>
              <p>Trạng thái: {getStatusText(table.status)}</p>
            </div>
          ))}
        </div>
      )}
      <button
        onClick={fetchTables}
        className="mb-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        Làm mới danh sách bàn
      </button>
      {selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Đặt bàn {selectedTable.tableNumber}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chọn ngày</label>
                <select
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedTime('');
                    setLeaveTime('');
                  }}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Chọn giờ đến</label>
                <select
                  value={selectedTime}
                  onChange={(e) => {
                    setSelectedTime(e.target.value);
                    setLeaveTime('');
                  }}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                  disabled={!selectedDate}
                >
                  <option value="">Chọn giờ</option>
                  {filteredTimes.map((time) => (
                    <option key={time} value={time}>
                      {new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </option>
                  ))}
                </select>
              </div>
              {/* Thêm chọn giờ về */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chọn giờ về</label>
                <select
                  value={leaveTime}
                  onChange={(e) => setLeaveTime(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
        </div>
      )}
    </div>
  );
};

export default BookingForm;