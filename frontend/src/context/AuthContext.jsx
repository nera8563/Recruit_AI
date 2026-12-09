import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user); // { id, name, email, role: "student" | "recruiter" | "admin" }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const signIn = async (email, password, role) => {
    const res = await api.post("/auth/signin", { email, password, role });
    await fetchCurrentUser();
    return res.data;
  };

  const signUp = async (name, email, password, role = "student", company = "") => {
    const res = await api.post("/auth/signup", { name, email, password, role, company });
    return res.data;
  };

  const signOut = async () => {
    await api.post("/auth/signout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, refresh: fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);