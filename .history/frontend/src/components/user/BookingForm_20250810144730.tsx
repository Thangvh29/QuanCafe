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
  const [leaveTime, setLeaveTime] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [availableDates, setAvailableDates] = useState<string[]>([]);

  const getAuthToken = () => localStorage.getItem('token') || '';

  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = getAuthToken();
        if (!token) {
          setError('Vui lòng đăng nhập lại.');
          return;
        }
        const res = await axios.get('/api/user/booking/tables', {
          params: { numberOfPeople: numberOfPeople ? Number(numberOfPeople) : undefined },
          headers: { Authorization: `Bearer ${token}` },
        });
        setTables(res.data.tables);
        onTablesUpdate(res.data.tables);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };
    fetchTables();
  }, [numberOfPeople, onTablesUpdate]);

  useEffect(() => {
    const fetchAvailableTimes = async () => {
      if (!selectedTable) return;
      try {
        const token = getAuthToken();
        const res = await axios.get(`/api/user/booking/tables/${selectedTable._id}/available-times`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableTimes(res.data.availableTimes);
        const dates = Array.from(new Set(res.data.availableTimes.map((time: string) =>
          new Date(time).toISOString().split('T')[0]
        )));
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
    if (!selectedTable) return setError('Vui lòng chọn một bàn.');
    if (!numberOfPeople || !selectedDate || !selectedTime || !leaveTime)
      return setError('Vui lòng nhập đủ thông tin.');

    const bookingDateTime = new Date(`${selectedDate}T${selectedTime.split('T')[1]}`).toISOString();
    const endBookingDateTime = new Date(`${selectedDate}T${leaveTime.split('T')[1]}`).toISOString();

    try {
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
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Tìm kiếm và đặt bàn</h2>
      <div className="mb-4">
        <label className="block mb-1">Số người</label>
        <input
          type="number"
          value={numberOfPeople}
          onChange={(e) => setNumberOfPeople(e.target.value)}
          min="1"
          className="w-full p-3 border rounded-lg"
          placeholder="Nhập số người"
        />
      </div>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {tables.map((table) => (
            <div key={table._id} className="border rounded-lg p-4 shadow-md cursor-pointer"
              onClick={() => setSelectedTable(table)}>
              <h3 className="text-lg font-semibold">Bàn {table.tableNumber}</h3>
              <p>Số chỗ: {table.seatCount}</p>
            </div>
          ))}
        </div>
      )}

      {selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Đặt bàn {selectedTable.tableNumber}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1">Chọn ngày</label>
                <select
                  value={selectedDate}
                  onChange={(e) => { setSelectedDate(e.target.value); setSelectedTime(''); setLeaveTime(''); }}
                  className="w-full p-3 border rounded-lg"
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
                <label className="block mb-1">Giờ đến</label>
                <select
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full p-3 border rounded-lg"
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

              <div>
                <label className="block mb-1">Giờ về</label>
                <select
                  value={leaveTime}
                  onChange={(e) => setLeaveTime(e.target.value)}
                  className="w-full p-3 border rounded-lg"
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

              <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg">Đặt bàn</button>
              <button type="button" onClick={() => setSelectedTable(null)} className="px-4 py-2 bg-gray-300 rounded-lg">Hủy</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingForm;
