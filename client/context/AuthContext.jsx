import { createContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

// ✅ Backend URL
const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

// ✅ Context creation
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);

  // ✅ Function: Check authentication using token
  const checkAuth = async () => {
    try {
      const { data } = await axios.get("/api/auth/check");

      if (data.success) {
        setAuthUser(data.user);
        connectSocket(data.user);
      } else {
        handleLogoutCleanup();
      }
    } catch (error) {
      console.log("checkAuth error:", error.message);
      handleLogoutCleanup();
    }
  };

  // ✅ Function: Handle login
  const login = async (state, credentials) => {
    try {
      const { data } = await axios.post(`/api/auth/${state}`, credentials);
      if (data.success) {
        setAuthUser(data.userData);
        connectSocket(data.userData);
        axios.defaults.headers.common["token"] = data.token;
        setToken(data.token);
        localStorage.setItem("token", data.token);
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // ✅ Function: Handle logout + socket disconnect
  const logout = async () => {
    handleLogoutCleanup();
    toast.success("Logged out successfully");
  };

  // ✅ Reusable cleanup (invalid token / logout)
  const handleLogoutCleanup = () => {
    localStorage.removeItem("token");
    setToken(null);
    setAuthUser(null);
    setOnlineUsers([]);
    axios.defaults.headers.common["token"] = null;
    if (socket) socket.disconnect();
  };

  // ✅ Function: Update Profile
  // const updateProfile = async (body) => {
  //   try {
  //     const { data } = await axios.put("/api/auth/update-profile", body);
  //     if (data.success) {
  //       setAuthUser(data.user);
  //       toast.success("Profile updated successfully");
  //     }
  //   } catch (error) {
  //     toast.error(error.message);
  //   }
  // };

const updateProfile = async (formData) => {
  try {
    const res = await fetch(`${backendUrl}/api/auth/update-profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        token: token, // or Authorization if backend uses that
      },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    if (data.success) {
      setAuthUser(data.user);
      toast.success("Profile updated successfully");
    } else {
      toast.error(data.message || "Failed to update profile");
    }
  } catch (error) {
    toast.error(error.message);
  }
};


  // ✅ Function: Connect socket
  const connectSocket = (userData) => {
    if (!userData || socket?.connected) return;

    const newSocket = io(backendUrl, {
      query: { userId: userData._id },
    });

    newSocket.connect();
    setSocket(newSocket);

    newSocket.on("getOnlineUsers", (userIds) => {
      setOnlineUsers(userIds);
    });
  };

  // ✅ useEffect: run when token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["token"] = token;
      checkAuth();
    } else {
      handleLogoutCleanup();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // ✅ Value to share across app
  const value = {
    axios,
    authUser,
    onlineUsers,
    socket,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
