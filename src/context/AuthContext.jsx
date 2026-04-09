import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext(null);

const STORAGE_KEY = "wetrack-demo-user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const storedUser = window.localStorage.getItem(STORAGE_KEY);

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    setIsReady(true);
  }, []);

  const loginDemo = () => {
    const demoUser = {
      id: "demo-user",
      name: "Demo User",
      email: "demo@wetrack.app",
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const logoutDemo = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const value = {
    user,
    isReady,
    loginDemo,
    logoutDemo,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
