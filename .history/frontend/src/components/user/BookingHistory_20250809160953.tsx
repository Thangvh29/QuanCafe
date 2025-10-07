import React from 'react';
import type { Booking } from '../../types/types';

interface BookingHistoryProps {
  bookings: Booking[];
  onCancel: (id: string) => Promise<void>;
}

const BookingHistory: React.FC<BookingHistoryProps> = ({ bookings, onCancel }) => {
  return (
    <div className="mb-6 bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Lịch sử đặt bàn</h2>
      {bookings.length === 0 ? (
        <p className="text-gray-500 text-center">Bạn chưa có đặt bàn nào.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking._id} className="border rounded-lg p-4 bg-gray-50 shadow-sm">
              <p className="text-gray-700"><strong>Bàn:</strong> {(booking.tableId as any).tableNumber || 'Không xác định'}</p>
              <p className="text-gray-700"><strong>Số người:</strong> {booking.numberOfPeople}</p>
              <p className="text-gray-700"><strong>Thời gian:</strong> {new Date(booking.bookingDateTime).toLocaleString('vi-VN')}</p>
              <p className="text-gray-700"><strong>Tên:</strong> {booking.customerName || 'Không có'}</p>
              <p className="text-gray-700"><strong>Số điện thoại:</strong> {booking.phoneNumber || 'Không có'}</p>
              <p className="text-gray-700"><strong>Trạng thái:</strong> {booking.status}</p>
              {['pending', 'confirmed'].includes(booking.status) && (
                <button
                  onClick={() => onCancel(booking._id)}
                  className="mt-3 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors duration-300"
                >
                  Hủy đặt bàn
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingHistory;