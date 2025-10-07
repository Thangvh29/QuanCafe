import { createContext } from "react";

export interface AuthContextType {
  role: string | null;
  setRole: (role: string | null) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
