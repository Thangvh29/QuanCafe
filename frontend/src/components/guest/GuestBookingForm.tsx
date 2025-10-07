import React, { useState, useEffect } from 'react';
import axios from 'axios';
import type { Table } from '../../types/types'; // Giả sử types.ts đã có Table

interface GuestBookingFormProps {
  onSubmit: (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    endBookingDateTime: string;
    customerName: string;
    phoneNumber: string;
  }) => Promise<{ bookingId: string }>; // Trả về bookingId để hiển thị
  onTablesUpdate: (tables: Table[]) => void;
}

const GuestBookingForm: React.FC<GuestBookingFormProps> = ({ onSubmit, onTablesUpdate }) => {
  const [numberOfPeople, setNumberOfPeople] = useState('');
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [leaveTime, setLeaveTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState<{ start: string; end: string }[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get('/api/guest/bookings/tables', {
          params: { numberOfPeople: numberOfPeople ? Number(numberOfPeople) : undefined },
        });
        setTables(response.data.tables);
        onTablesUpdate(response.data.tables);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Lỗi khi tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };

    if (numberOfPeople) fetchTables();
  }, [numberOfPeople, onTablesUpdate]);

  useEffect(() => {
    const fetchAvailableTimes = async () => {
      if (!selectedTable) return;
      try {
        const response = await axios.get(`/api/guest/bookings/times/${selectedTable._id}`);
        setAvailableTimes(response.data.availableTimes);
        const dates = [...new Set(response.data.availableTimes.map((t: { start: string }) => t.start.split('T')[0]))];
        setAvailableDates(dates);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Lỗi khi tải khung giờ.');
      }
    };

    fetchAvailableTimes();
  }, [selectedTable]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
    setSelectedTime('');
    setLeaveTime('');
  };

  const filteredTimes = availableTimes.filter((t) => t.start.startsWith(selectedDate));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable || !selectedDate || !selectedTime || !leaveTime) {
      setError('Vui lòng chọn đầy đủ thông tin.');
      return;
    }

    const bookingDateTime = `${selectedDate}T${selectedTime}`;
    const endBookingDateTime = `${selectedDate}T${leaveTime}`;

    try {
      setLoading(true);
      setError(null);
      const { bookingId } = await onSubmit({
        tableId: selectedTable._id,
        numberOfPeople: Number(numberOfPeople),
        bookingDateTime,
        endBookingDateTime,
        customerName,
        phoneNumber,
      });
      setSuccessMessage(`Đặt bàn thành công! Booking ID: ${bookingId}. Lưu ID này để hủy nếu cần.`);
      // Reset form
      setSelectedTable(null);
      setSelectedDate('');
      setSelectedTime('');
      setLeaveTime('');
      setCustomerName('');
      setPhoneNumber('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Lỗi khi đặt bàn.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Đặt bàn</h2>
      {successMessage && <p className="text-green-500 bg-green-100 p-2 rounded mb-4">{successMessage}</p>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số người</label>
          <input
            type="number"
            value={numberOfPeople}
            onChange={(e) => setNumberOfPeople(e.target.value)}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            min="1"
            required
          />
        </div>
        {loading ? (
          <p className="text-gray-600">Đang tải bàn...</p>
        ) : tables.length === 0 ? (
          <p className="text-gray-500 text-center">Không có bàn phù hợp.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tables.map((table) => (
              <div
                key={table._id}
                onClick={() => setSelectedTable(table)}
                className={`cursor-pointer border rounded-lg p-4 hover:shadow-md transition-shadow ${
                  selectedTable?._id === table._id ? 'border-blue-500 shadow-md' : ''
                }`}
              >
                <img src={table.image} alt={`Bàn ${table.tableNumber}`} className="w-full h-32 object-cover rounded-md mb-2" />
                <h3 className="font-semibold">Bàn {table.tableNumber}</h3>
                <p className="text-sm text-gray-600">Sức chứa: {table.seatCount} người</p>
                <p className="text-sm text-gray-600">Vị trí: {table.position}</p>
                <p className="text-sm text-gray-600">Mô tả: {table.description}</p>
              </div>
            ))}
          </div>
        )}
        {selectedTable && (
          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chọn ngày</label>
              <input
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            {selectedDate && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chọn giờ đến</label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Chọn giờ</option>
                  {filteredTimes.map((t, index) => (
                    <option key={index} value={t.start.split('T')[1]}>
                      {t.start.split('T')[1]} - {t.end.split('T')[1]}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {selectedTime && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Giờ về (dự kiến)</label>
                <input
                  type="time"
                  value={leaveTime}
                  onChange={(e) => setLeaveTime(e.target.value)}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            )}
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
                disabled={loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                {loading ? 'Đang đặt...' : 'Đặt bàn'}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default GuestBookingForm;