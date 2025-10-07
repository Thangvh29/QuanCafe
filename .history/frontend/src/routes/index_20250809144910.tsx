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
import BookingPage from '../pages/user/BookingPage';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Chung */}
          <Route path='/login' element={<LoginRegister />} />
          <Route path='/' element={<HomePage />} />
          {/* Admin */}
          <Route path='/admin/dashboard' element={<Dashboard />} />
          <Route path='/admin/user' element={<AdminDashboard />} />
          <Route path='/admin/user/new' element={<AdminDashboard />} />
          <Route path='/admin/user/:id' element={<AdminDashboard />} />
          <Route path='/admin/personnel' element={<PersonnelDashboard />} />
          <Route path='/admin/order' element={<OrderManagement />} />
          <Route path='/admin/booking' element={<BookingManagement />} />
          <Route path='/admin/ship' element={<ShipManagementPage />} />
          <Route path='/admin/voucher' element={<VoucherManagementPage />} />
          <Route path='/admin/comment' element={<CommentManagementPage />} />
          {/* User */}
          <Route path='/user/booking' element={<BookingPage />} />
          <Route path='/user/profile' element={<ProfilePage />} />
          {/* Guest */}
          <Route path='/guest/booking' element={<HomePage />} />
          <Route path='/guest/order' element={<HomePage />} />
          <Route path='/guest/tables' element={<HomePage />} />
          <Route path='/guest/ship' element={<HomePage />} />
          <Route path='/guest/voucher' element={<HomePage />} />
          {/* Not Found */}
          <Route path='*' element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;