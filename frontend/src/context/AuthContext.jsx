import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

const makeSession = (user, token) => ({
  id: user?.id || user?._id || "",
  name: user?.name || "",
  email: user?.email || "",
  role: user?.role || "user",
  profileImage: user?.profileImage || "",
  token,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const saved = JSON.parse(localStorage.getItem("user") || "null");
        const token = saved?.token || localStorage.getItem("token");

        if (!token) {
          localStorage.removeItem("user");
          localStorage.removeItem("token");
          return;
        }

        const { data } = await api.get("/auth/me");

        const session = makeSession(data.user, token);

        if (active) {
          localStorage.setItem("user", JSON.stringify(session));
          localStorage.removeItem("token");
          setUser(session);
        }
      } catch (error) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");

        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // SAVE LOGIN SESSION
  const saveSession = (data) => {
    if (!data?.token || !data?.user) {
      throw new Error("User or token missing from server response");
    }

    const session = makeSession(data.user, data.token);

    localStorage.setItem("user", JSON.stringify(session));
    localStorage.removeItem("token");

    setUser(session);

    return session;
  };

  // UPDATE USER SESSION
  const updateUserSession = (userData) => {
    if (!user?.token) {
      throw new Error("Please login again");
    }

    const updatedSession = makeSession({ ...user, ...userData }, user.token);

    localStorage.setItem("user", JSON.stringify(updatedSession));
    setUser(updatedSession);

    return updatedSession;
  };

  // LOGIN
  const login = async (form) => {
    const { data } = await api.post("/auth/login", form);

    saveSession(data);

    return data;
  };

  // SIGNUP
  const signup = async (form) => {
    const { data } = await api.post("/auth/signup", form);

    saveSession(data);

    return data;
  };

  // UPDATE NAME AND EMAIL
  const updateProfile = async (form) => {
    const { data } = await api.put("/auth/profile", {
      name: form.name.trim(),
      email: form.email.trim(),
    });

    if (!data?.user) {
      throw new Error("Invalid server response");
    }

    updateUserSession(data.user);

    return data;
  };

  // UPLOAD / CHANGE PROFILE IMAGE
  const updateProfileImage = async (file) => {
    const formData = new FormData();

    formData.append("image", file);

    const { data } = await api.put("/auth/profile-image", formData);

    if (!data?.user) {
      throw new Error("Invalid server response");
    }

    updateUserSession(data.user);

    return data;
  };

  // REMOVE PROFILE IMAGE
  const removeProfileImage = async () => {
    const { data } = await api.delete("/auth/profile-image");

    if (!data?.user) {
      throw new Error("Invalid server response");
    }

    updateUserSession(data.user);

    return data;
  };

  // CHANGE PASSWORD
  const changePassword = async (form) => {
    const { data } = await api.put("/auth/change-password", form);

    return data;
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        updateProfile,
        updateProfileImage,
        removeProfileImage,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
