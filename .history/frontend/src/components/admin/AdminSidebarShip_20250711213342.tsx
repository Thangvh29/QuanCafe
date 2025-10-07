import React from 'react';
import { NavLink } from 'react-router-dom';

const AdminSidebarShip: React.FC = () => {
  return (
    <div className="w-64 bg-gray-800 text-white h-screen p-4">
      <h2 className="text-xl font-bold mb-6">Quản lý Admin</h2>
      <nav className="space-y-2">
        <NavLink
          to="/admin/shipping"
          className={({ isActive }) =>
            isActive
              ? 'block py-2 px-4 bg-indigo-600 rounded'
              : 'block py-2 px-4 hover:bg-gray-700 rounded'
          }
        >
          Quản lý đơn giao hàng
        </NavLink>
        <NavLink
          to="/admin/shipping/history"
          className={({ isActive }) =>
            isActive
              ? 'block py-2 px-4 bg-indigo-600 rounded'
              : 'block py-2 px-4 hover:bg-gray-700 rounded'
          }
        >
          Lịch sử đơn giao hàng
        </NavLink>
        <NavLink
          to="/admin/booking"
          className={({ isActive }) =>
            isActive
              ? 'block py-2 px-4 bg-indigo-600 rounded'
              : 'block py-2 px-4 hover:bg-gray-700 rounded'
          }
        >
          Quản lý đặt bàn
        </NavLink>
        <NavLink
          to="/admin/order"
          className={({ isActive }) =>
            isActive
              ? 'block py-2 px-4 bg-indigo-600 rounded'
              : 'block py-2 px-4 hover:bg-gray-700 rounded'
          }
        >
          Quản lý đơn hàng
        </NavLink>
      </nav>
    </div>
  );
};

export default AdminSidebarShip;