import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface BookingActionsProps {
  bookingId: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  onAction: () => void;
}

const BookingActions: React.FC<BookingActionsProps> = ({ bookingId, status, onAction }) => {
  const BASE_URL = 'http://localhost:5000'; // URL của backend

  const handleConfirm = async () => {
    try {
      await axios.put(`${BASE_URL}/api/admin/booking/bookings/${bookingId}/confirm`, {}, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Đã duyệt booking');
      onAction();
    } catch (error) {
      console.error('Error confirming booking:', error);
      toast.error(`Lỗi khi duyệt booking: ${(error as Error).message}`);
    }
  };

  const handleCancel = async () => {
    try {
      await axios.put(`${BASE_URL}/api/admin/booking/bookings/${bookingId}/cancel`, {}, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      toast.success('Đã hủy booking');
      onAction();
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error(`Lỗi khi hủy booking: ${(error as Error).message}`);
    }
  };

  return (
    <div className="space-x-2">
      {status === 'pending' && (
        <>
          <button
            onClick={handleConfirm}
            className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600"
          >
            Duyệt
          </button>
          <button
            onClick={handleCancel}
            className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Hủy
          </button>
        </>
      )}
      {(status === 'confirmed' || status === 'cancelled' || status === 'completed') && (
        <span className="text-gray-500">Đã xử lý</span>
      )}
    </div>
  );
};

export default BookingActions;