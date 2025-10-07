import React from 'react';
import GuestSidebarOrder from '../../components/guest/GuestSidebarOrder';

const GuestOrderPage: React.FC = () => {
  return (
    <div className="container mx-auto min-h-[calc(100vh-4rem)]">
      <GuestSidebarOrder />
    </div>
  );
};

export default GuestOrderPage;