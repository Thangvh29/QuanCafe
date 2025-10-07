import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthProvider';
import Layout from '../layout/layout';
import LoginRegister from '../pages/auth/LoginRegister';
import HomePage from '../pages/auth/HomePage';
import NotFound from '../pages/notfound/NotFound';
import AdminDashboard from '../pages/admin/AdminDashboard';
import PersonnelDashboard from '../pages/admin/PersonnelDashboard';
import OrderManagement from '../pages/admin/OrderManagement';
import BookingManagement from '../pages/admin/BookingManagement';
import ShipManagementPage from '../pages/admin/ShipManagementPage';
import VoucherManagementPage from '../pages/admin/voucherManagementPage';
import CommentManagementPage from '../pages/admin/CommentManagementPage';
import Dashboard from '../pages/admin/Dashboard';
import ProfilePage from '../pages/user/ProfilePage';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Authentication */}
          <Route path='/login' element={<LoginRegister />} />
          
          {/* Admin Routes (ưu tiên trước và có prefix khác biệt) */}
          <Route path='/admin' element={<Dashboard />} />
          <Route path='/admin/dashboard' element={<Dashboard />} />
          <Route path='/admin/users' element={<AdminDashboard />} />
          <Route path='/admin/users/new' element={<AdminDashboard />} />
          <Route path='/admin/users/:id' element={<AdminDashboard />} />
          <Route path='/admin/personnel' element={<PersonnelDashboard />} />
          <Route path='/admin/orders' element={<OrderManagement />} />
          <Route path='/admin/bookings' element={<BookingManagement />} />
          <Route path='/admin/ships' element={<ShipManagementPage />} />
          <Route path='/admin/vouchers' element={<VoucherManagementPage />} />
          <Route path='/admin/comments' element={<CommentManagementPage />} />
          
          {/* User Routes */}
          <Route path='/' element={<HomePage />} />
          <Route path='/profile' element={<ProfilePage />} />
          <Route path='/user/order' element={<HomePage />} />
          <Route path='/user/booking' element={<HomePage />} />
          <Route path='/user/tables' element={<HomePage />} />
          <Route path='/user/ship' element={<HomePage />} />
          <Route path='/user/voucher' element={<HomePage />} />
          
          {/* Guest Routes */}
          <Route path='/guest/order' element={<HomePage />} />
          <Route path='/guest/booking' element={<HomePage />} />
          <Route path='/guest/tables' element={<HomePage />} />
          <Route path='/guest/ship' element={<HomePage />} />
          
          {/* Legacy routes for backward compatibility (có thể bỏ sau) */}
          <Route path='/order' element={<HomePage />} />
          <Route path='/booking' element={<HomePage />} />
          <Route path='/tables' element={<HomePage />} />
          <Route path='/ship' element={<HomePage />} />
          <Route path='/voucher' element={<HomePage />} />
          
          {/* Not Found - phải đặt cuối cùng */}
          <Route path='*' element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;