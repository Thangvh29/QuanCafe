import React, { createContext, useState, useEffect } from "react";

interface AuthContextType {
  role: string | null;
  setRole: (role: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // TODO: Replace with real token decoding / API role check
      const userRole = "user"; // Simulated
      setRole(userRole);
    } else {
      setRole("guest");
    }
  }, []);

  return (
    <AuthContext.Provider value={{ role, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}
