import React from 'react';
import type { Booking } from '../../types/types';

interface BookingHistoryProps {
  bookings: Booking[];
  onCancel: (id: string) => Promise<void>;
}

const BookingHistory: React.FC<BookingHistoryProps> = ({ bookings, onCancel }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Lịch sử đặt bàn</h2>
      {bookings.length === 0 ? (
        <p className="text-gray-500">Bạn chưa có đặt bàn nào.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking._id} className="border rounded-lg p-4">
              <p><strong>Bàn:</strong> {(booking.tableId as any).tableNumber || 'Không xác định'}</p>
              <p><strong>Số người:</strong> {booking.numberOfPeople}</p>
              <p><strong>Thời gian:</strong> {new Date(booking.bookingDateTime).toLocaleString('vi-VN')}</p>
              <p><strong>Tên:</strong> {booking.customerName || 'Không có'}</p>
              <p><strong>Số điện thoại:</strong> {booking.phoneNumber || 'Không có'}</p>
              <p><strong>Trạng thái:</strong> {booking.status}</p>
              {['pending', 'confirmed'].includes(booking.status) && (
                <button
                  onClick={() => onCancel(booking._id)}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 mt-2"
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