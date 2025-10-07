import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { debounce } from 'lodash';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarBooking from '../../components/admin/AdminSidebarBooking';

interface Booking {
  _id?: string;
  tableNumber: number;
  customerName: string;
  bookingDateTime: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status: 'available' | 'booked' | 'occupied';
}

const BookingManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { tab } = useParams<{ tab?: string }>();
  const [activeTab, setActiveTab] = useState<string>(tab || 'todayBookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      if (['todayBookings', 'historyBookings', 'addBooking'].includes(activeTab)) {
        fetchBookings(activeTab);
      } else if (['manageTables', 'addTable'].includes(activeTab)) {
        fetchTables();
      }
    }
  }, [user, navigate, location, activeTab]);

  const fetchBookings = debounce(async (tab: string) => {
    try {
      let endpoint = '/api/admin/booking/bookings';
      if (tab === 'todayBookings') {
        endpoint = '/api/admin/booking/bookings/today';
      } else if (tab === 'historyBookings') {
        endpoint = '/api/admin/booking/bookings/history';
      }
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  }, 500);

  const fetchTables = debounce(async () => {
    try {
      const response = await axios.get('/api/admin/booking/tables', {
        withCredentials: true,
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setTables(response.data.tables || []);
    } catch (error) {
      console.error('Error fetching tables:', error);
    }
  }, 500);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    navigate(`/booking/${tab}`);
    if (['todayBookings', 'historyBookings', 'addBooking'].includes(tab)) {
      fetchBookings(tab);
    } else if (['manageTables', 'addTable'].includes(tab)) {
      fetchTables();
    }
  };

  const handleBookingUpdate = () => {
    fetchBookings(activeTab);
  };

  const handleTableUpdate = () => {
    fetchTables();
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] pt-0">
      <AdminSidebarBooking
        activeTab={activeTab}
        onTabChange={handleTabChange}
        bookings={bookings}
        tables={tables}
        onBookingUpdate={handleBookingUpdate}
        onTableUpdate={handleTableUpdate}
      />
    </div>
  );
};

export default BookingManagement;