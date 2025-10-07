import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import axios from 'axios';
import AvailableTables from '../../components/user/AvailableTables';
import BookingForm from '../../components/user/BookingForm';
import BookingHistory from '../../components/user/BookingHistory';
import type { Table, Booking } from '../../types/types';

const BookingPage: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [tables, setTables] = useState<Table[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [numberOfPeople, setNumberOfPeople] = useState<number | null>(null);
  const [bookingDateTime, setBookingDateTime] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Chuyển hướng nếu là guest
  useEffect(() => {
    if (role === 'guest') {
      navigate('/login');
    }
  }, [role, navigate]);

  const getAuthToken = () => localStorage.getItem('token') || '';

  // Debug: Kiểm tra component đã mount chưa
  useEffect(() => {
    console.log('BookingPage component mounted');
    console.log('Token:', getAuthToken());
    return () => console.log('BookingPage component unmounted');
  }, []);

  // ... phần còn lại của BookingPage giữ nguyên
};

// ... giữ nguyên phần còn lại của file
export default BookingPage;