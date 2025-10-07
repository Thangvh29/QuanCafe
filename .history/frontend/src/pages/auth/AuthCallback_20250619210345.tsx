import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setRole } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    const userStr = searchParams.get("user");

    if (token && userStr) {
      const user = JSON.parse(decodeURIComponent(userStr));
      localStorage.setItem("token", token);

      // Xác định vai trò dựa trên user.role từ backend
      let role = "guest"; // Mặc định là guest nếu không xác định
      if (user.role) {
        if (user.role === "admin" || user.role === "user") {
          role = user.role; // Gán role từ backend nếu là admin hoặc user
        }
      } else if (user.oauthProvider) {
        // Nếu dùng OAuth nhưng không có role, mặc định là user
        role = "user";
      }

      setRole(role);
      navigate("/");
    } else {
      // Nếu không có token hoặc user, chuyển hướng về login với thông báo lỗi
      navigate("/login?error=auth_failed");
    }
  }, [navigate, searchParams, setRole]);

  return <div>Loading...</div>;
};

export default AuthCallback;