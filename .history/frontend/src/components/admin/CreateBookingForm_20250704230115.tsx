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

  const resetForm = () =>
    setFormData({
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

      toast.success('🎉 Thêm đặt chỗ thành công!');
      resetForm();
      onSubmitSuccess();
    } catch (error) {
      toast.error(`❌ Lỗi khi thêm đặt chỗ: ${(error as Error).message}`);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200 mt-6 w-full max-w-3xl mx-auto">
      <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">🪑 Thêm Đặt Chỗ Mới</h3>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: 'Số Bàn', name: 'tableNumber' },
          { label: 'Số Ghế', name: 'seatCount' },
          { label: 'Số Người', name: 'numberOfPeople' },
        ].map(({ label, name }) => (
          <div key={name}>
            <label className="block text-sm font-medium mb-1">{label} *</label>
            <input
              type="number"
              value={(formData as any)[name]}
              onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>
        ))}

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Thời Gian Đặt *</label>
          <input
            type="datetime-local"
            value={formData.bookingDateTime}
            onChange={(e) => setFormData({ ...formData, bookingDateTime: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Tên Khách *</label>
          <input
            type="text"
            value={formData.customerName}
            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            required
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Số Điện Thoại *</label>
          <input
            type="text"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            required
          />
        </div>

        <div className="md:col-span-2 flex justify-end gap-3 pt-4">
          <button
            type="submit"
            className="px-6 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition"
          >
            ✅ Thêm Đặt Chỗ
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="px-6 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500 transition"
          >
            🔄 Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBookingForm;
