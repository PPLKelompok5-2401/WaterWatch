import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { AuthUser } from "../types/waterwatch";
import { authService } from "../services/feature1_authService";
import { getAuthToken } from "../services/apiClient";

interface AuthContextType {
  user: AuthUser | null;
  loggedIn: boolean;
  isAdmin: boolean;
  authReady: boolean;
  login: (user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loggedIn: false,
  isAdmin: false,
  authReady: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const token = getAuthToken();
      const stored = localStorage.getItem("waterwatch_user");
      if (!token || !stored) return null;
      return JSON.parse(stored) as AuthUser;
    } catch {
      return null;
    }
  });
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setAuthReady(true);
      return;
    }
    authService
      .getMe()
      .then((freshUser) => {
        setUser(freshUser);
        localStorage.setItem("waterwatch_user", JSON.stringify(freshUser));
      })
      .catch(() => {
        localStorage.removeItem("waterwatch_token");
        localStorage.removeItem("waterwatch_user");
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  const login = (u: AuthUser) => {
    localStorage.setItem("waterwatch_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loggedIn: Boolean(user),
        isAdmin: user?.role === "admin",
        authReady,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
