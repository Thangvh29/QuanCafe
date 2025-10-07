import React from 'react';
import GuestSidebarShip from '../../components/guest/GuestSidebarShip';

const GuestShipPage: React.FC = () => {
  return (
    <div className="container mx-auto min-h-[calc(100vh-4rem)]">
      <GuestSidebarShip />
    </div>
  );
};

export default GuestShipPage;