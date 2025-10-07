import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarBooking from '../../components/admin/AdminSidebarBooking';
import CreateBookingForm from '../../components/admin/CreateBookingForm';
import TableManagement from '../../components/admin/TableManagement';

interface Booking {
  _id: string;
  tableId: { tableNumber: number; seatCount: number; status: string };
  seatCount: number;
  numberOfPeople: number;
  bookingDateTime: string;
  arrivalTime: string | null;
  customerName: string;
  phoneNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

interface Table {
  _id?: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status?: 'available' | 'booked' | 'occupied';
}

const BookingManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<string>('todayBookings');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchBookings();
      fetchTables();
    }
  }, [user, navigate, location]);

  const fetchBookings = async () => {
    try {
      const endpoint = activeTab === 'historyBookings' ? '/api/admin/booking/bookings/history' : '/api/admin/booking/bookings';
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setBookings(response.data.bookings || response.data);
    } catch (error) {
      console.error(`Lỗi khi lấy danh sách booking: ${(error as Error).message}`);
    }
  };

  const fetchTables = async () => {
    try {
      const response = await axios.get('/api/admin/tables', {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setTables(response.data.tables || []);
    } catch (error) {
      console.error(`Lỗi khi lấy danh sách bàn: ${(error as Error).message}`);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'addBooking' || tab === 'manageTables') setIsModalOpen(true);
    if (tab === 'todayBookings' || tab === 'historyBookings') fetchBookings();
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (activeTab === 'addBooking' || activeTab === 'manageTables') setActiveTab('todayBookings');
    fetchBookings(); // Làm mới danh sách sau khi thêm
    fetchTables();  // Làm mới danh sách bàn
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] pt-0">
      <AdminSidebarBooking activeTab={activeTab} onTabChange={handleTabChange} />
      {isModalOpen && activeTab === 'addBooking' && (
        <CreateBookingForm onSubmitSuccess={handleCloseModal} onClose={handleCloseModal} />
      )}
      {isModalOpen && activeTab === 'manageTables' && (
        <TableManagement onTableUpdate={handleCloseModal} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default BookingManagement;