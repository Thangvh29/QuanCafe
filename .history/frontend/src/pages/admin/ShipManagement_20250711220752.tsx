import React from 'react';
import AdminSidebarShip from '../../components/admin/AdminSidebarShip';

const ShipManagementPage: React.FC = () => {
  return (
    <div className="bg-gray-100 min-h-[calc(100vh-64px)] pt-16">
      <AdminSidebarShip />
    </div>
  );
};

export default ShipManagementPage;