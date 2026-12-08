import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

// Read role from JWT payload if the login response did not include it
function decodeJwt(token) {
  try {
    return JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return {};
  }
}

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem("medislot_auth")) || { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadSaved);

  const login = useCallback((token, user) => {
    const payload = decodeJwt(token);
    const next = {
      token,
      user: user || { id: payload.id },
      role: user?.role || payload.role || "patient",
    };
    setAuth(next);
    localStorage.setItem("medislot_auth", JSON.stringify(next));
  }, []);

  const logout = useCallback(() => {
    setAuth({ user: null, token: null, role: null });
    localStorage.removeItem("medislot_auth");
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
