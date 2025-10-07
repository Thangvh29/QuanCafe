import React, { useState, useEffect } from 'react';
import axios from 'axios';
import type { Table } from '../../types/types';

interface BookingFormProps {
  selectedTableId: string | null;
  onSubmit: (data: {
    tableId: string;
    numberOfPeople: number;
    bookingDateTime: string;
    customerName?: string;
    phoneNumber?: string;
  }) => Promise<void>;
  onTablesUpdate: (tables: Table[]) => void;
  onTableStatsUpdate: (stats: { available: number; booked: number }) => void;
}

const BookingForm: React.FC<BookingFormProps> = ({ selectedTableId, onSubmit, onTablesUpdate, onTableStatsUpdate }) => {
  const [numberOfPeople, setNumberOfPeople] = useState('');
  const [bookingDateTime, setBookingDateTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getAuthToken = () => localStorage.getItem('token') || '';

  // Lấy danh sách bàn khả dụng
  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get('/api/user/booking/tables', {
          params: {
            numberOfPeople: numberOfPeople ? Number(numberOfPeople) : undefined,
            bookingDateTime: bookingDateTime || undefined,
          },
          headers: { Authorization: `Bearer ${getAuthToken()}` },
        });
        console.log('Tables response:', response.data);
        onTablesUpdate(response.data.tables);
        onTableStatsUpdate({
          available: response.data.tables.length,
          booked: response.data.totalTables - response.data.tables.length,
        });
      } catch (err: any) {
        console.error('Error fetching tables:', err);
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };
    if (numberOfPeople || bookingDateTime) {
      fetchTables();
    }
  }, [numberOfPeople, bookingDateTime, onTablesUpdate, onTableStatsUpdate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTableId) {
      setError('Vui lòng chọn một bàn.');
      return;
    }
    if (!numberOfPeople || !bookingDateTime) {
      setError('Vui lòng nhập số người và thời gian đặt.');
      return;
    }
    if (phoneNumber && !/^(\+?[0-9]{1,4})?[0-9]{9,12}$/.test(phoneNumber)) {
      setError('Số điện thoại không hợp lệ.');
      return;
    }
    try {
      await onSubmit({
        tableId: selectedTableId,
        numberOfPeople: Number(numberOfPeople),
        bookingDateTime,
        customerName: customerName || undefined,
        phoneNumber: phoneNumber || undefined,
      });
      setError(null);
      setNumberOfPeople('');
      setBookingDateTime('');
      setCustomerName('');
      setPhoneNumber('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt bàn thất bại.');
    }
  };

  return (
    <div className="mb-6 bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Tìm kiếm và đặt bàn</h2>
      {loading && <p className="text-gray-600">Đang tải...</p>}
      <form