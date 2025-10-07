import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import SidebarBooking from '../../components/user/SidebarBooking';
import axios from 'axios'; // Thêm import axios
import type { Table, Booking } from '../../types/types';

const BookingPage: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('bookTable');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    if (role !== 'user') {
      console.log('Redirecting to /login, role:', role);
      navigate('/login');
    }
  }, [role, navigate]);

  const handleBookingUpdate = async () => {
    try {
      const response = await axios.get('/api/user/booking/user', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setBookings(response.data.bookings || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    }
  };

  // Load bookings khi component mount
  useEffect(() => {
    if (role === 'user') {
      handleBookingUpdate();
    }
  }, [role]);

  return (
    <div className="container mx-auto min-h-[calc(100vh-4rem)]">
      <SidebarBooking
        activeTab={activeTab}
        onTabChange={setActiveTab}
        bookings={bookings}
        tables={tables}
        onBookingUpdate={handleBookingUpdate}
      />
    </div>
  );
};

export default BookingPage;