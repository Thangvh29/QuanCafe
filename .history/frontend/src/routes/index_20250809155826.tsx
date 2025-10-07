const ProtectedRoutes = () => {
  const { role } = useAuth();

  return (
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

        <Route path='*' element={<NotFound />} />
      </Route>
    </Routes>
  );
};

const AppRoutes = () => {
  return (
    <AuthProvider>
      <ProtectedRoutes />
    </AuthProvider>
  );
};

export default AppRoutes;