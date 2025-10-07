import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthProvider';
import type { Table } from '../../types/types';
import { motion } from 'framer-motion';

interface BookingFormProps {
  onSubmit: (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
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
        const response = await axios.get('/api/user/booking/tables', {
          params: { numberOfPeople: numberOfPeople ? Number(numberOfPeople) : undefined },
          headers: { Authorization: `Bearer ${token}` },
        });
        setTables(response.data.tables);
        onTablesUpdate(response.data.tables);
      } catch (err: any) {
        setError('Không thể tải danh sách bàn.');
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
        const response = await axios.get(`/api/user/booking/tables/${selectedTable._id}/available-times`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableTimes(response.data.availableTimes);
        const dates = Array.from(new Set(response.data.availableTimes.map((t: string) =>
          new Date(t).toISOString().split('T')[0]
        )));
        setAvailableDates(dates);
      } catch {
        setError('Không thể tải thời gian khả dụng.');
      }
    };
    fetchAvailableTimes();
  }, [selectedTable]);

  const filteredTimes = availableTimes.filter(
    (time) => new Date(time).toISOString().split('T')[0] === selectedDate
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTable || !selectedDate || !selectedTime) {
      setError('Vui lòng chọn bàn, ngày và giờ.');
      return;
    }
    const bookingDateTime = new Date(`${selectedDate}T${selectedTime.split('T')[1]}`).toISOString();
    await onSubmit({
      tableId: selectedTable._id,
      numberOfPeople: Number(numberOfPeople),
      bookingDateTime,
      customerName,
      phoneNumber,
    });
    setSelectedTable(null);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Tìm & Đặt bàn</h2>

      {/* Input số người */}
      <div className="mb-4">
        <label className="block text-sm font-medium mb-1">Số người</label>
        <input
          type="number"
          value={numberOfPeople}
          onChange={(e) => setNumberOfPeople(e.target.value)}
          min="1"
          className="w-full p-3 border rounded-lg"
          placeholder="Nhập số người"
        />
      </div>

      {/* Danh sách bàn */}
      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <motion.div
              key={table._id}
              whileHover={{ scale: 1.03 }}
              className={`relative border rounded-lg p-4 cursor-pointer shadow ${
                table.status === 'available' ? 'bg-green-50' :
                table.status === 'booked' ? 'bg-yellow-50' : 'bg-red-50'
              }`}
              onClick={() => setSelectedTable(table)}
            >
              <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full text-white ${
                table.status === 'available' ? 'bg-green-500' :
                table.status === 'booked' ? 'bg-yellow-500' : 'bg-red-500'
              }`}>{table.status}</span>
              <img src={table.image || 'https://via.placeholder.com/150'} className="w-full h-32 object-cover rounded-md mb-3" />
              <h3 className="font-semibold">Bàn {table.tableNumber}</h3>
              <p>Số chỗ: {table.seatCount}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal */}
      {selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-6 rounded-lg max-w-md w-full"
          >
            <h3 className="text-xl font-bold mb-4">Đặt bàn {selectedTable.tableNumber}</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Chọn ngày */}
              <select
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setSelectedTime(''); }}
                className="w-full p-3 border rounded-lg"
              >
                <option value="">Chọn ngày</option>
                {availableDates.map((d) => (
                  <option key={d} value={d}>{new Date(d).toLocaleDateString('vi-VN')}</option>
                ))}
              </select>

              {/* Chọn giờ */}
              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full p-3 border rounded-lg"
                disabled={!selectedDate}
              >
                <option value="">Chọn giờ</option>
                {filteredTimes.map((t) => (
                  <option key={t} value={t}>
                    {new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Tên khách hàng"
                className="w-full p-3 border rounded-lg"
              />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Số điện thoại"
                className="w-full p-3 border rounded-lg"
              />

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedTable(null)} className="px-4 py-2 bg-gray-300 rounded-lg">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg">Đặt</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default BookingForm;
