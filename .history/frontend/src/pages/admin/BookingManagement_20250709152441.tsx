import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarBooking from '../../components/admin/AdminSidebarBooking';

const BookingManagement: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<string>('todayBookings');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    }
  }, [user, navigate, location]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] pt-0">
      <AdminSidebarBooking activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
};

export default BookingManagement;