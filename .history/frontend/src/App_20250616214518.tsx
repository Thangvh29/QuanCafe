import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AuthPage from "./pages/auth/authPage"; // Trang đăng nhập + đăng ký dạng slide
import NotFound from "./pages/notfound/NotFound"; // Trang 404 (tùy bạn)
import ResetPassword from "../pages/auth/ResetPassword"; // Trang đặt lại mật khẩu
import ForgotPassword from "./pages/auth/ForgotPassword"; // Trang quên mật khẩu
import HomePage from "./pages/user/HomePage"; // Trang sau khi đăng nhập (có thể là menu hoặc dashboard)

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
