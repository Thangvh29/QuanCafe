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
import CommentPage from '../pages/user/CommentPage';
import VoucherPage from '../pages/user/VoucherPage';
import OrderPage from '../pages/user/OrderPage';
import ShipPage from '../pages/user/ShipPage';
import GuestBookingPage from '../pages/guest/GuestBookingPage';
import GuestOrderPage from '../pages/guest/GuestOrderPage';
import GuestShipPage from '../pages/guest/GuestShipPage';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Chung */}
          <Route path='/login' element={<LoginRegister />} />
          <Route path='/' element={<HomePage />} />

          {/* Admin Routes */}
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/user' element={<AdminDashboard />} />
          <Route path='/user/new' element={<AdminDashboard />} />
          <Route path='/user/:id' element={<AdminDashboard />} />
          <Route path='/personnel' element={<PersonnelDashboard />} />
          <Route path='/order' element={<OrderManagement />} />
          <Route path='/booking' element={<BookingManagement />} />
          <Route path='/ship' element={<ShipManagementPage />} />
          <Route path='/voucher' element={<VoucherManagementPage />} />
          <Route path='/comment' element={<CommentManagementPage />} />

          {/* User Routes */}
          <Route path='/user/booking' element={<BookingPage />} />
          <Route path='/profile' element={<ProfilePage />} />
          <Route path='/user/order' element={<OrderPage />} />
          <Route path='/user/ship' element={<ShipPage />} />
          <Route path='/user/voucher' element={<VoucherPage />} />
          <Route path='/user/comment' element={<CommentPage />} />


          {/* Guest Routes */}
          <Route path='guest/booking' element={<GuestBookingPage />} />
          <Route path='guest/order' element={<GuestOrderPage />} />
          <Route path='guest/ship' element={<GuestShipPage />} />
          <Route path='guest/voucher' element={<HomePage />} />

          {/* Not Found */}
          <Route path='*' element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;