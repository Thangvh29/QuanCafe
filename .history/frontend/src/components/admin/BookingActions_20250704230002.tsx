import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface BookingActionsProps {
  bookingId: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  onAction: () => void;
}

const BookingActions: React.FC<BookingActionsProps> = ({ bookingId, status, onAction }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = async (action: 'confirm' | 'cancel') => {
    try {
      setIsLoading(true);
      await axios.put(`/api/admin/bookings/${bookingId}/${action}`, {}, {
        withCredentials: true,
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success(action === 'confirm' ? 'Đã duyệt booking' : 'Đã hủy booking');
      onAction();
    } catch (error) {
      toast.error(`Lỗi khi xử lý booking: ${(error as Error).message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      {status === 'pending' ? (
        <>
          <button
            onClick={() => handleAction('confirm')}
            disabled={isLoading}
            className="px-3 py-1 bg-green-500 text-white text-xs rounded-md hover:bg-green-600 disabled:opacity-50"
          >
            ✔ Duyệt
          </button>
          <button
            onClick={() => handleAction('cancel')}
            disabled={isLoading}
            className="px-3 py-1 bg-red-500 text-white text-xs rounded-md hover:bg-red-600 disabled:opacity-50"
          >
            ✖ Hủy
          </button>
        </>
      ) : (
        <span className="text-gray-500 text-sm italic">Đã xử lý</span>
      )}
    </div>
  );
};

export default BookingActions;
