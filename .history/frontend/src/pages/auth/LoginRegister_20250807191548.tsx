
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/style/pages/auth/LoginRegister.css";
import LoginRegisterDesktop from "./LoginRegisterDesktop";
import LoginRegisterMobile from "./LoginRegisterMobile";
import { useAuth } from "../../context/AuthProvider";

const LoginRegister: React.FC = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);
  const navigate = useNavigate();
  const { setRole } = useAuth();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const [isRightPanelActive, setIsRightPanelActive] = useState(false);
  const [signupData, setSignupData] = useState({ name: "", email: "", password: "", phone: "" }); // Thêm phone
  const [signinData, setSigninData] = useState({ name: "", email: "", password: "" });
  const [signupError, setSignupError] = useState<string | null>(null);
  const [signinError, setSigninError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/");
  }, [navigate]);

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError(null);
    setLoading(true);

    if (!signupData.name || !signupData.email || !signupData.password || !signupData.phone) {
      setSignupError("All fields are required");
      setLoading(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupData.email)) {
      setSignupError("Invalid email format");
      setLoading(false);
      return;
    }

    if (!/^\d{10}$/.test(signupData.phone)) { // Kiểm tra định dạng số điện thoại (ví dụ: 10 chữ số)
      setSignupError("Invalid phone number format");
      setLoading(false);
      return;
    }

    if (signupData.password.length < 6) {
      setSignupError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (!/(?=.*[A-Za-z])(?=.*\d)/.test(signupData.password)) {
      setSignupError("Password must contain at least one letter and one number");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupData),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server returned non-JSON response");
      }

      const data = await response.json();

      if (!response.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          const errorMessages = data.errors.map((err: any) => err.msg).join(", ");
          throw new Error(errorMessages);
        } else {
          throw new Error(data.message || "Registration failed");
        }
      }

      setSignupError("Registration successful!");
      localStorage.setItem("token", data.token);

      const userRole = data.role || data.user?.role || "user";
      setRole(userRole);

      setTimeout(() => {
        setSignupData({ name: "", email: "", password: "", phone: "" });
        setSignupError(null);
        setIsRightPanelActive(false);
        navigate("/");
      }, 1000);
    } catch (err) {
      console.error("Registration error:", err);
      setSignupError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  // handleSigninSubmit và các hàm khác giữ nguyên
  const handleSigninSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigninError(null);
    setLoading(true);

    if (!signinData.email || !signinData.password) {
      setSigninError("All fields are required");
      setLoading(false);
      return;
    }

    if (signinData.email.trim() === "") {
      setSigninError("Please provide a valid email or username");
      setLoading(false);
      return;
    }

    const loginData = {
      name: signinData.email,
      email: signinData.email,
      password: signinData.password,
    };

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server returned non-JSON response");
      }

      const data = await response.json();

      if (!response.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          const errorMessages = data.errors.map((err: any) => err.msg).join(", ");
          throw new Error(errorMessages);
        } else {
          throw new Error(data.message || "Login failed");
        }
      }

      setSigninError("Login successful!");
      localStorage.setItem("token", data.token);

      const userRole = data.role || data.user?.role || "user";
      setRole(userRole);

      setTimeout(() => {
        setSigninData({ name: "", email: "", password: "" });
        setSigninError(null);
        navigate("/");
      }, 1000);
    } catch (err) {
      console.error("Login error:", err);
      setSigninError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = prompt("Enter your email for password reset:");
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      try {
        const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });

        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          const text = await response.text();
          console.error("Non-JSON response:", text);
          throw new Error("Server returned non-JSON response");
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to send reset email");
        }

        alert(data.message || "Password reset link sent to your email");
      } catch (err) {
        console.error("Forgot password error:", err);
        alert("Error: " + (err instanceof Error ? err.message : "An error occurred"));
      }
    } else if (email) {
      alert("Please enter a valid email address");
    }
  };

  const handleSocialLogin = async (provider: string) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/${provider}`, {
        method: "HEAD",
      });

      if (response.status === 503) {
        alert(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login is not configured yet. Please use email/password login.`);
        return;
      }

      window.location.href = `${API_URL}/api/auth/${provider}`;
    } catch (error) {
      console.error(`${provider} login error:`, error);
      alert(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login is temporarily unavailable. Please use email/password login.`);
    }
  };

  return isMobile ? (
    <LoginRegisterMobile
      signupData={signupData}
      setSignupData={setSignupData}
      signinData={signinData}
      setSigninData={setSigninData}
      signupError={signupError}
      setSignupError={setSignupError}
      signinError={signinError}
      setSigninError={setSigninError}
      loading={loading}
      setLoading={setLoading}
      handleSignupSubmit={handleSignupSubmit}
      handleSigninSubmit={handleSigninSubmit}
      handleForgotPassword={handleForgotPassword}
      handleSocialLogin={handleSocialLogin}
    />
  ) : (
    <LoginRegisterDesktop
      isRightPanelActive={isRightPanelActive}
      setIsRightPanelActive={setIsRightPanelActive}
      signupData={signupData}
      setSignupData={setSignupData}
      signinData={signinData}
      setSigninData={setSigninData}
      signupError={signupError}
      setSignupError={setSignupError}
      signinError={signinError}
      setSigninError={setSigninError}
      loading={loading}
      setLoading={setLoading}
      handleSignupSubmit={handleSignupSubmit}
      handleSigninSubmit={handleSigninSubmit}
      handleForgotPassword={handleForgotPassword}
      handleSocialLogin={handleSocialLogin}
    />
  );
};

export default LoginRegister;