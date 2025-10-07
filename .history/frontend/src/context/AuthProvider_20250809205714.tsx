import { createContext, useContext, useState, useEffect } from "react";

interface AuthContextType {
  role: string | null;
  setRole: (role: string | null) => void;
  user: any;
  setUser: (user: any) => void;
  token: string | null;
  setToken: (token: string | null) => void;
  checkToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));

  const checkToken = async () => {
    const storedToken = localStorage.getItem("token");
    console.log('Checking token:', storedToken); // Debug
    if (storedToken) {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
        const response = await fetch(`${API_URL}/api/auth/verify`, {
          headers: {
            'Authorization': `Bearer ${storedToken}`,
          },
        });

        if (response.ok) {
          const userData = await response.json();
          console.log('Verification success, userData:', userData); // Debug
          setUser(userData.user);
          setRole(userData.role || "user");
          setToken(storedToken);
        } else {
          console.log('Verification failed, response:', response.status); // Debug
          localStorage.removeItem("token");
          setRole("guest");
          setUser(null);
          setToken(null);
        }
      } catch (error) {
        console.error("Token verification failed:", error); // Debug
        try {
          const payload = JSON.parse(atob(storedToken.split('.')[1]));
          console.log('Decoded payload:', payload); // Debug
          setUser({ role: payload.role, userId: payload.userId });
          setRole(payload.role || "user");
          setToken(storedToken);
        } catch (decodeError) {
          console.error("Token decode failed:", decodeError); // Debug
          localStorage.removeItem("token");
          setRole("guest");
          setUser(null);
          setToken(null);
        }
      }
    } else {
      console.log('No token found, setting role to guest'); // Debug
      setRole("guest");
      setUser(null);
      setToken(null);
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
    <AuthContext.Provider value={{ role, setRole, user, setUser, token, setToken, checkToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};