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
      toast.success('Thêm đặt chỗ thành công!');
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
      toast.error(`Lỗi khi thêm đặt chỗ: ${(error as Error).message}`);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">📝 Thêm Đặt Chỗ Mới</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Số bàn */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Bàn *</label>
          <input
            type="number"
            value={formData.tableNumber}
            onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>

        {/* Số ghế */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Ghế *</label>
          <input
            type="number"
            value={formData.seatCount}
            onChange={(e) => setFormData({ ...formData, seatCount: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>

        {/* Số người */}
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

        {/* Thời gian đặt */}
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

        {/* Tên khách */}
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

        {/* Số điện thoại */}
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

        {/* Hành động */}
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Thêm Đặt Chỗ
          </button>
          <button
            type="button"
            onClick={() =>
              setFormData({
                tableNumber: '',
                seatCount: '',
                numberOfPeople: '',
                bookingDateTime: '',
                customerName: '',
                phoneNumber: '',
              })
            }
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
