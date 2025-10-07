import { Routes, Route } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider'; // Import useAuth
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
import { AuthProvider } from '../context/AuthProvider';

const AppRoutes = () => {
  const { role } = useAuth(); // Lấy role từ AuthContext

  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          {/* Chung */}
          <Route path='/login' element={<LoginRegister />} />
          <Route path='/' element={<HomePage />} />
          
          {/* Admin Routes */}
          {role === 'admin' && (
            <>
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
            </>
          )}

          {/* User Routes */}
          {role === 'user' && (
            <>
              <Route path='/booking' element={<BookingPage />} />
              <Route path='/profile' element={<ProfilePage />} />
              <Route path='/order' element={<HomePage />} />
              <Route path='/ship' element={<HomePage />} />
              <Route path='/voucher' element={<HomePage />} />
            </>
          )}

          {/* Guest Routes */}
          {role === 'guest' && (
            <>
              <Route path='/booking' element={<HomePage />} />
              <Route path='/order' element={<HomePage />} />
              <Route path='/ship' element={<HomePage />} />
              <Route path='/voucher' element={<HomePage />} />
            </>
          )}

          {/* Not Found */}
          <Route path='*' element={<NotFound />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;