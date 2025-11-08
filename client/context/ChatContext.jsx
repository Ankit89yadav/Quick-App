import { createContext, useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";
import axios from "axios";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMessages, setUnseenMessages] = useState({}); // unseen message count

  const { socket } = useContext(AuthContext); // Access socket from AuthContext

  // 🔹 Get all users for sidebar
  const getAllUsers = async () => {
    try {
      const { data } = await axios.get("/api/messages/users");
      if (data.success) {
        setUsers(data.users || []);
        setUnseenMessages(data.unseenMessages || {});
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // 🔹 Get messages of selected user
  const getMessages = async (userId) => {
    try {
      const { data } = await axios.get(`/api/messages/${userId}`);

      // debug: agar console pe dekhna ho
      // console.log("GET MESSAGES response:", data);

      if (data.success) {
        // ensure messages is always an array
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      } else {
        toast.error(data.message);
        setMessages([]); // safe fallback
      }
    } catch (error) {
      toast.error(error.message);
      setMessages([]); // safe fallback
    }
  };

  // 🔹 Send message to selected user
  const sendMessage = async (messageContent) => {
    try {
      if (!selectedUser) return toast.error("No user selected");

      const messageData = messageContent;
      const { data } = await axios.post(
        `/api/messages/send/${selectedUser._id}`,
        messageData
      );

      if (data.success) {
        // safe append: if prev is not an array, replace with new-array
        setMessages((prev) =>
          Array.isArray(prev) ? [...prev, data.newMessage] : [data.newMessage]
        );
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  // 🔹 Subscribe to incoming messages
  const subscribeToMessages = () => {
    if (!socket) return;

    socket.on("newMessage", (newMessage) => {
      if (selectedUser && newMessage.senderId === selectedUser._id) {
        newMessage.seen = true;
        setMessages((prev) =>
          Array.isArray(prev) ? [...prev, newMessage] : [newMessage]
        );
        axios.put(`/api/messages/mark/${selectedUser._id}`).catch(() => {});
      } else {
        setUnseenMessages((prev) => ({
          ...prev,
          [newMessage.senderId]: prev?.[newMessage.senderId]
            ? prev[newMessage.senderId] + 1
            : 1,
        }));
      }
    });
  };

  const unsubscribeFromMessages = () => {
    if (socket) socket.off("newMessage");
  };

  useEffect(() => {
    subscribeToMessages();
    return () => unsubscribeFromMessages();
  }, [socket, selectedUser]);

  const value = {
    messages,
    setMessages,
    users,
    setUsers,
    getAllUsers,
    getMessages,
    sendMessage,
    selectedUser,
    setSelectedUser,
    unseenMessages,
    setUnseenMessages,
  };

  return (
    <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
  );
};

export default ChatProvider;
 