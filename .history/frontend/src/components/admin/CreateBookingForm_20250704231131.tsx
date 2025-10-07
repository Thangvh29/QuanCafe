import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface CreateBookingFormProps {
  onSubmitSuccess: () => void;
}

const CreateBookingForm: React.FC<CreateBookingFormProps> = ({ onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    tableNumber: '',
    seatCount: '',
    numberOfPeople: '',
    bookingDateTime: '',
    customerName: '',
    phoneNumber: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/bookings', formData, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Thêm booking thành công');
      setFormData({
        tableNumber: '',
        seatCount: '',
        numberOfPeople: '',
        bookingDateTime: '',
        customerName: '',
        phoneNumber: '',
      });
      onSubmitSuccess();
    } catch (error) {
      toast.error(`Lỗi khi thêm booking: ${(error as Error).message}`);
    }
  };

  return (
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
            onClick={() => setFormData({
              tableNumber: '',
              seatCount: '',
              numberOfPeople: '',
              bookingDateTime: '',
              customerName: '',
              phoneNumber: '',
            })}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBookingForm;