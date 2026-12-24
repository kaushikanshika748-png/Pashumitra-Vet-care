import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("pashumitra_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("pashumitra_token") || null;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      fetchCurrentProfile();
    }
  }, [token]);

  const fetchCurrentProfile = async () => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem("pashumitra_user", JSON.stringify(data.user));
      } else {
        logout();
      }
    } catch (err) {
      console.warn("Could not verify session:", err);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Login failed");

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("pashumitra_token", data.token);
      localStorage.setItem("pashumitra_user", JSON.stringify(data.user));
      setLoading(false);
      return data.user;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const demoLogin = async (role) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Demo login failed");

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("pashumitra_token", data.token);
      localStorage.setItem("pashumitra_user", JSON.stringify(data.user));
      setLoading(false);
      return data.user;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Registration failed");

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("pashumitra_token", data.token);
      localStorage.setItem("pashumitra_user", JSON.stringify(data.user));
      setLoading(false);
      return data.user;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("pashumitra_token");
    localStorage.removeItem("pashumitra_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        role: user ? user.role : null,
        login,
        demoLogin,
        register,
        logout,
        fetchCurrentProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
