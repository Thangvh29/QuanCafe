import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface CreateBookingFormProps {
  onSubmitSuccess: () => void;
  onClose: () => void;
}

interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
}

const CreateBookingForm: React.FC<CreateBookingFormProps> = ({ onSubmitSuccess, onClose }) => {
  const [formData, setFormData] = useState({
    tableId: '',
    seatCount: '',
    numberOfPeople: '',
    bookingDateTime: '',
    customerName: '',
    phoneNumber: '',
  });
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await axios.get('/api/admin/booking/tables', {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setTables(response.data.tables || []);
      } catch (error) {
        toast.error(`Lỗi khi lấy danh sách bàn: ${(error as Error).message}`);
      }
    };
    fetchTables();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const selectedTable = tables.find((table) => table._id === formData.tableId);
      if (!selectedTable) {
        toast.error('Vui lòng chọn bàn hợp lệ');
        return;
      }
      await axios.post('/api/admin/booking/bookings', { ...formData, seatCount: selectedTable.seatCount }, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Thêm đặt chỗ thành công');
      setFormData({
        tableId: '',
        seatCount: '',
        numberOfPeople: '',
        bookingDateTime: '',
        customerName: '',
        phoneNumber: '',
      });
      onSubmitSuccess();
      onClose();
    } catch (error) {
      toast.error(`Lỗi khi thêm đặt chỗ: ${(error as Error).message}`);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">📝 Thêm Đặt Chỗ Mới</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Bàn *</label>
          <select
            value={formData.tableId}
            onChange={(e) => {
              const selectedTable = tables.find((table) => table._id === e.target.value);
              setFormData({
                ...formData,
                tableId: e.target.value,
                seatCount: selectedTable ? selectedTable.seatCount.toString() : '',
              });
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          >
            <option value="">Chọn bàn</option>
            {tables.map((table) => (
              <option key={table._id} value={table._id}>
                Bàn {table.tableNumber} ({table.seatCount} ghế)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Ghế *</label>
          <input
            type="number"
            value={formData.seatCount}
            readOnly
            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Người *</label>
          <input
            type="number"
            value={formData.numberOfPeople}
            onChange={(e) => setFormData({ ...formData, numberOfPeople: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thời Gian Đặt *</label>
          <input
            type="datetime-local"
            value={formData.bookingDateTime}
            onChange={(e) => setFormData({ ...formData, bookingDateTime: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Tên Khách *</label>
          <input
            type="text"
            value={formData.customerName}
            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Điện Thoại *</label>
          <input
            type="text"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Thêm Đặt Chỗ
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBookingForm;