import React, { useEffect, useState } from 'react';
import axios from 'axios';
import type { Booking } from '../../types/types';
import { motion } from 'framer-motion';

interface BookingHistoryProps {
  onCancel: (id: string) => Promise<void>;
}

const BookingHistory: React.FC<BookingHistoryProps> = ({ onCancel }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get('/api/user/booking/user', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setBookings(res.data.bookings || []);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const now = new Date();
  const activeBookings = bookings.filter(b => new Date(b.bookingDateTime) > now && b.status === 'confirmed');
  const pastBookings = bookings.filter(b => !(new Date(b.bookingDateTime) > now && b.status === 'confirmed'));

  const StatusBadge = ({ status }: { status: string }) => {
    const colors: any = {
      confirmed: 'bg-green-500',
      cancelled: 'bg-red-500',
      completed: 'bg-gray-400',
      pending: 'bg-yellow-500'
    };
    return <span className={`px-2 py-1 text-xs rounded-full text-white ${colors[status] || 'bg-gray-500'}`}>{status}</span>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-3">Đang hoạt động</h2>
        {loading ? <p>Đang tải...</p> : activeBookings.length === 0 ? <p>Không có booking.</p> :
          activeBookings.map(b => (
            <motion.div key={b._id} whileHover={{ scale: 1.01 }} className="border rounded-lg p-4 bg-green-50 shadow">
              <div className="flex justify-between items-center">
                <p><strong>Bàn:</strong> {(b.tableId as any).tableNumber}</p>
                <StatusBadge status={b.status} />
              </div>
              <p><strong>Thời gian:</strong> {new Date(b.bookingDateTime).toLocaleString('vi-VN')}</p>
              <p><strong>Tên:</strong> {b.customerName}</p>
              <p><strong>SDT:</strong> {b.phoneNumber}</p>
              <button onClick={() => onCancel(b._id!)} className="mt-2 px-3 py-1 bg-red-500 text-white rounded">Hủy</button>
            </motion.div>
          ))
        }
      </div>

      <div>
        <h2 className="text-xl font-bold mb-3">Lịch sử</h2>
        {pastBookings.length === 0 ? <p>Không có lịch sử.</p> :
          pastBookings.map(b => (
            <motion.div key={b._id} whileHover={{ scale: 1.01 }} className="border rounded-lg p-4 bg-gray-50 shadow">
              <div className="flex justify-between items-center">
                <p><strong>Bàn:</strong> {(b.tableId as any).tableNumber}</p>
                <StatusBadge status={b.status} />
              </div>
              <p><strong>Thời gian:</strong> {new Date(b.bookingDateTime).toLocaleString('vi-VN')}</p>
              <p><strong>Tên:</strong> {b.customerName}</p>
              <p><strong>SDT:</strong> {b.phoneNumber}</p>
            </motion.div>
          ))
        }
      </div>
    </div>
  );
};

export default BookingHistory;
