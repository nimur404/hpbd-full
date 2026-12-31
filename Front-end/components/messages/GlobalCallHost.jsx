"use client";

import { useEffect, useState } from "react";
import { createContext } from "react";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import AudioCallControls from "@/components/messages/AudioCallControls";

const socketUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/api\/v1\/?$/, "").replace(/\/$/, "");
export const RealtimeSocketContext = createContext(null);

export default function GlobalCallHost({ children }) {
  const token = useSelector((state) => state.auth?.token);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      return undefined;
    }
    const connection = io(socketUrl, { auth: { token, channel: "calls" }, reconnection: true, reconnectionDelayMax: 5000 });
    setSocket(connection);
    return () => {
      connection.disconnect();
    };
  }, [token]);

  return <RealtimeSocketContext.Provider value={socket}>{children}{socket && <AudioCallControls socket={socket} />}</RealtimeSocketContext.Provider>;
}
