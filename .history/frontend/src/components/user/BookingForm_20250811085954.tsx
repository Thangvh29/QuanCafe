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
}

const BookingForm: React.FC<BookingFormProps> = ({ onSubmit }) => {
  const { user } = useAuth();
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

  const getAuthToken = () => localStorage.getItem('token') || '';

  // Lấy danh sách bàn riêng cho BookingForm
  useEffect(() => {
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
        setTables(response.data.tables || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };
    fetchTables();
  }, [numberOfPeople]);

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
          new Set(response.data.availableTimes.map((time: string) =>
            new Date(time).toISOString().split('T')[0]
          ))
        );
        setAvailableDates(dates);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải thời gian khả dụng.');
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
      setError('Vui lòng nhập đầy đủ thông tin.');
      return;
    }
    try {
      const bookingDateTime = new Date(`${selectedDate}T${selectedTime.split('T')[1]}`).toISOString();
      const endBookingDateTime = new Date(`${selectedDate}T${leaveTime.split('T')[1]}`).toISOString();

      await onSubmit({
        tableId: selectedTable._id,
        numberOfPeople: Number(numberOfPeople),
        bookingDateTime,
        endBookingDateTime,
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
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Tìm kiếm và đặt bàn</h2>

      {/* Bộ lọc */}
      <input
        type="number"
        value={numberOfPeople}
        onChange={(e) => setNumberOfPeople(e.target.value)}
        placeholder="Số người"
        className="w-full p-3 border rounded-lg mb-4"
      />

      {loading ? (
        <p className="text-gray-600">Đang tải...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {tables.length === 0 ? (
            <p className="text-gray-500 text-center col-span-full">Không có bàn khả dụng.</p>
          ) : (
            tables.map((table) => (
              <div
                key={table._id}
                className="border rounded-lg p-4 bg-white shadow-md hover:shadow-xl cursor-pointer"
                onClick={() => setSelectedTable(table)}
              >
                <img
                  src={table.image || 'https://via.placeholder.com/150'}
                  alt={`Bàn ${table.tableNumber}`}
                  className="w-full h-40 object-cover rounded-md mb-3"
                />
                <h3 className="text-lg font-semibold">Bàn {table.tableNumber}</h3>
                <p>Số chỗ ngồi: {table.seatCount}</p>
              </div>
            ))
          )}
        </div>
      )}

      {selectedTable && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <select value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
            <option value="">Chọn ngày</option>
            {availableDates.map((date) => (
              <option key={date} value={date}>
                {new Date(date).toLocaleDateString('vi-VN')}
              </option>
            ))}
          </select>

          <select value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)}>
            <option value="">Chọn giờ đến</option>
            {filteredTimes.map((time) => (
              <option key={time} value={time}>
                {new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </option>
            ))}
          </select>

          <select value={leaveTime} onChange={(e) => setLeaveTime(e.target.value)}>
            <option value="">Chọn giờ về</option>
            {filteredTimes
              .filter((time) => !selectedTime || new Date(time) > new Date(selectedTime))
              .map((time) => (
                <option key={time} value={time}>
                  {new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </option>
              ))}
          </select>

          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Tên khách hàng"
          />

          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Số điện thoại"
          />

          {error && <p className="text-red-500">{error}</p>}

          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
            Đặt bàn
          </button>
        </form>
      )}
    </div>
  );
};

export default BookingForm;
