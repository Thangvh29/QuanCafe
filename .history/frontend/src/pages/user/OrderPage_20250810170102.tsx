import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SidebarOrder from '../../components/user/SliderbarOrder';
import { useAuth } from '../../context/AuthProvider';

const OrderPage: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role !== 'user') {
      navigate('/login');
    }
  }, [role, navigate]);

  return (
    <div className="container mx-auto min-h-[calc(100vh-4rem)]">
      <SidebarOrder />
    </div>
  );
};

export default OrderPage;