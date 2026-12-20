import { createContext, useCallback, useEffect, useState } from "react";
import { apiRequest, getToken, onUnauthorized, setToken } from "../services/api";

export const AuthContext = createContext(null);

// The signed-in user as the screens use it: { uid, email }.
const toUser = (profile) => (profile ? { uid: profile.uid, email: profile.email } : null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [authError, setAuthError] = useState("");

  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    // A sign-in that has expired or been removed sends you back to the login page.
    const stopListening = onUnauthorized(() => {
      setToken(null);
      setUser(null);
    });

    if (!getToken()) {
      setIsReady(true);
      return stopListening;
    }

    apiRequest("/api/me")
      .then((profile) => {
        if (active) {
          setUser(toUser(profile));
        }
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        if (error?.status === 401) {
          setToken(null);
        } else {
          setAuthError(error.message);
        }
      })
      .finally(() => {
        if (active) {
          setIsReady(true);
        }
      });

    return () => {
      active = false;
      stopListening();
    };
  }, []);

  const signup = async (name, email, password) => {
    setAuthError("");
    const result = await apiRequest("/api/auth/signup", { method: "POST", body: { name, email, password } });
    setToken(result.token);
    setUser(toUser(result.user));
    return result;
  };

  const login = async (email, password) => {
    setAuthError("");
    const result = await apiRequest("/api/auth/login", { method: "POST", body: { email, password } });
    setToken(result.token);
    setUser(toUser(result.user));
    return result;
  };

  const clearAuthError = () => {
    setAuthError("");
  };

  const value = {
    user,
    isReady,
    authError,
    signup,
    login,
    logout,
    clearAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
