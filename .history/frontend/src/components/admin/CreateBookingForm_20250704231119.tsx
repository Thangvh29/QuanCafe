import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'react-toastify';

interface CreateBookingFormProps {
  onSubmitSuccess: () => void;
  onClose: () => void;
}

const CreateBookingForm: React.FC<CreateBookingFormProps> = ({ onSubmitSuccess, onClose }) => {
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
      await axios.post('/api/admin/booking/bookings', formData, {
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
      onClose();
    } catch (error) {
      toast.error(`Lỗi khi thêm booking: ${(error as Error).message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <motion.form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-6 rounded-xl shadow-xl space-y-4"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <h3 className="text-xl font-bold text-gray-800 mb-2">Thêm Đặt Chỗ</h3>
        <div>
          <label className="block text-sm font-medium mb-1">Số Bàn *</label>
          <input
            type="number"
            value={formData.tableNumber}
            onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Số Ghế *</label>
          <input
            type="number"
            value={formData.seatCount}
            onChange={(e) => setFormData({ ...formData, seatCount: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Số Người *</label>
          <input
            type="number"
            value={formData.numberOfPeople}
            onChange={(e) => setFormData({ ...formData, numberOfPeople: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Thời Gian Đặt *</label>
          <input
            type="datetime-local"
            value={formData.bookingDateTime}
            onChange={(e) => setFormData({ ...formData, bookingDateTime: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Tên Khách *</label>
          <input
            type="text"
            value={formData.customerName}
            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Số Điện Thoại *</label>
          <input
            type="text"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
            required
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Lưu
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
          >
            Hủy
          </button>
        </div>
      </motion.form>
    </div>
  );
};

export default CreateBookingForm;