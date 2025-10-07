import React, { createContext, useContext, useState, useEffect } from "react";

interface AuthContextType {
  role: string | null;
  setRole: (role: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Giả lập kiểm tra vai trò từ token (thay bằng logic thực tế từ backend)
      const userRole = "user"; // Thay bằng API call để lấy role
      setRole(userRole);
    } else {
      setRole("guest");
    }
  }, []);

  return <AuthContext.Provider value={{ role, setRole }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};