import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface AuthContextType {
  role: string | null;
  setRole: (role: string | null) => void;
  user: any;
  setUser: (user: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem('token');
      console.log('AuthProvider - Checking token:', token);

      if (token) {
        try {
          const response = await axios.get(`${API_URL}/api/auth/verify`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          console.log('AuthProvider - Verification success, userData:', response.data);

          setUser(response.data.user);
          setRole(response.data.role || 'user');
        } catch (error) {
          console.error('AuthProvider - Token verification failed:', error);
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            console.log('AuthProvider - Decoded payload:', payload);
            setUser({ id: payload._id, role: payload.role });
            setRole(payload.role || 'user');
          } catch (decodeError) {
            console.error('AuthProvider - Token decode failed:', decodeError);
            localStorage.removeItem('token');
            setRole('guest');
            setUser(null);
          }
        }
      } else {
        console.log('AuthProvider - No token found, setting role to guest');
        setRole('guest');
        setUser(null);
      }
    };

    checkToken();

    const handleStorageChange = () => checkToken();
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ role, setRole, user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};