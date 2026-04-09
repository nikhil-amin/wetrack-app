import { createContext, useEffect, useState } from "react";
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth, hasFirebaseConfig } from "../services/firebase";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setAuthError("Firebase config is missing. Add your project values to the .env file.");
      setIsReady(true);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsReady(true);
    });

    return unsubscribe;
  }, []);

  const signup = async (email, password) => {
    if (!auth) {
      throw new Error("Firebase authentication is not configured.");
    }

    setAuthError("");
    await setPersistence(auth, browserLocalPersistence);
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const login = async (email, password) => {
    if (!auth) {
      throw new Error("Firebase authentication is not configured.");
    }

    setAuthError("");
    await setPersistence(auth, browserLocalPersistence);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = async () => {
    if (!auth) {
      throw new Error("Firebase authentication is not configured.");
    }

    return signOut(auth);
  };

  const clearAuthError = () => {
    setAuthError("");
  };

  const value = {
    user,
    isReady,
    authError,
    hasFirebaseConfig,
    signup,
    login,
    logout,
    clearAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
