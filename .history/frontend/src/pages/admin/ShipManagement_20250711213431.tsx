import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminSidebarShip from '../../components/admin/AdminSidebarShip';
import ShipManagement from '../../components/admin/ShipManagement';
import ShipHistory from '../../components/admin/ShipHistory';

const ShipManagementPage: React.FC = () => {
  return (
    <div className="flex">
      <AdminSidebarShip />
      <div className="flex-1 p-6">
        <Routes>
          <Route path="/" element={<ShipManagement />} />
          <Route path="/history" element={<ShipHistory />} />
        </Routes>
      </div>
    </div>
  );
};

export default ShipManagementPage;