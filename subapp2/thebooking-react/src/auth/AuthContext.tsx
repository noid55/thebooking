import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { User } from '../types/user';
import { LoginDto } from '../types/auth';
import * as authService from './AuthService';
import { TOKEN_KEY } from './AuthService';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Decodes a token and returns the user, or null if the token is broken or expired
function decodeValidToken(token: string): User | null {
  try {
    const decoded = jwtDecode<User>(token);
    // exp is in seconds, Date.now() is in milliseconds
    return decoded.exp * 1000 > Date.now() ? decoded : null;
  } catch {
    return null;
  }
}

// Runs once at startup: reads the saved token, throws it away if it's no longer valid
function loadSavedToken(): string | null {
  const saved = localStorage.getItem(TOKEN_KEY);
  if (saved && decodeValidToken(saved)) {
    return saved;
  }
  localStorage.removeItem(TOKEN_KEY);
  return null;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(loadSavedToken);

  // The user is worked out from the token, so the two can never disagree
  const user = token ? decodeValidToken(token) : null;

  const login = async (credentials: LoginDto) => {
    const newToken = await authService.login(credentials);
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}