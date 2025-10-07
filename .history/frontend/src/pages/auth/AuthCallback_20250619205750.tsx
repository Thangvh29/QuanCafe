import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");
    const userStr = searchParams.get("user");
    if (token && userStr) {
      const user = JSON.parse(decodeURIComponent(userStr));
      localStorage.setItem("token", token);
      // Giả lập setRole từ context
      // Thay bằng cách thực tế với useAuth
      navigate("/");
    } else {
      navigate("/login?error=auth_failed");
    }
  }, [navigate, searchParams]);

  return <div>Loading...</div>;
};

export default AuthCallback;