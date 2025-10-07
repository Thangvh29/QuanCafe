// AuthProvider.tsx
import { createContext, useContext, useState, useEffect } from "react";

interface AuthContextType {
  role: string | null;
  setRole: (role: string | null) => void;
  user: any;
  setUser: (user: any) => void;
  token: string | null; // thêm
  setToken: (token: string | null) => void; // thêm
  checkToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  const checkToken = async () => {
    const token = localStorage.getItem("token");
    console.log('Checking token:', token); // Debug
    if (token) {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
        const response = await fetch(`${API_URL}/api/auth/verify`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const userData = await response.json();
          console.log('Verification success, userData:', userData); // Debug
          setUser(userData.user); // Cập nhật user từ userData.user
          setRole(userData.role || "user");
        } else {
          console.log('Verification failed, response:', response.status); // Debug
          localStorage.removeItem("token");
          setRole("guest");
          setUser(null);
        }
      } catch (error) {
        console.error("Token verification failed:", error); // Debug
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          console.log('Decoded payload:', payload); // Debug
          setUser({ role: payload.role, userId: payload.userId });
          setRole(payload.role || "user");
        } catch (decodeError) {
          console.error("Token decode failed:", decodeError); // Debug
          localStorage.removeItem("token");
          setRole("guest");
          setUser(null);
        }
      }
    } else {
      console.log('No token found, setting role to guest'); // Debug
      setRole("guest");
      setUser(null);
    }
  };

  useEffect(() => {
    checkToken();

    const handleStorageChange = () => checkToken();
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ role, setRole, user, setUser, checkToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};