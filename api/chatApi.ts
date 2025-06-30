import { io, Socket } from "socket.io-client";
import { SERVERChat_URL } from "../app/Key";

export interface ChatMessage {
  simulationId:string;
  senderId: string;
  senderType: "user" | "expert" | "admin" | "system";
  content: string;
  timestamp?: string;
}

export interface UserStatus {
  id: string;
  name?: string;
  avatar?: string;
  isOnline: boolean;
}

type EventHandlers = {
  onNewMessage?: (message: ChatMessage) => void;
  onHistory?: (messages: ChatMessage[]) => void;
  onStatusChange?: (status: UserStatus) => void;
  onSystemMessage?: (message: { message: string; simulationId: string; sender: string; timestamp: string }) => void;
  onError?: (error: any) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
};

class ChatSocket {
  private socket: Socket | null = null;
  private currentSimulationId: string | null = null;
  private userId: string | null = null;
  private senderType: "user" | "expert" | "admin" | null = null;
  private token: string | null = null;

  constructor(private serverUrl: string) { }

  connect(simulationId: string, userId: string | null, role: "user" | "expert" | "admin" | undefined, token: string | null, handlers: EventHandlers = {}) {
    if (!userId) {
      console.error("❌ Missing userId");
      handlers.onError?.(new Error("Missing userId"));
      return;
    }
    if (!role || (role !== "user" && role !== "expert" && role !== "admin")) {
      console.error("❌ Invalid role");
      handlers.onError?.(new Error("Role must be 'user', 'expert', or 'admin'"));
      return;
    }

    this.userId = userId;
    this.senderType = role;
    this.token = token;
    this.currentSimulationId = simulationId;

    this.socket = io(this.serverUrl, {
      transports: ["websocket"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 2000,
    });

    this.socket.on("connect", () => {
      console.log("📡 Connected to socket server");
      if (this.currentSimulationId) {
        this.joinRoom(this.currentSimulationId);
      }
      handlers.onConnect?.();
    });

    this.socket.on("disconnect", () => {
      console.log("❌ Disconnected from socket server");
      handlers.onDisconnect?.();
    });

    this.socket.on("chatMessage", handlers.onNewMessage || (() => { }));
    this.socket.on("history", handlers.onHistory || (() => { }));
    this.socket.on("statusUpdate", handlers.onStatusChange || (() => { }));
    this.socket.on("systemMessage", handlers.onSystemMessage || (() => { }));

    if (handlers.onError) {
      this.socket.on("connect_error", handlers.onError);
      this.socket.on("errorMessage", handlers.onError);
    }
  }

  private joinRoom(simulationId: string) {
    if (!this.socket || !this.userId || !this.senderType) {
      console.error("❌ Cannot join room - missing connection or data");
      return;
    }
    this.socket.emit("joinSimulation", {
      simulationId,
      entityId: this.userId,
      isExpert: this.senderType === "expert",
    });
  }

  async sendMessage(message: Omit<ChatMessage, "timestamp">): Promise<boolean> {
    if (!this.socket || !this.socket.connected) {
      console.error("❌ No server connection");
      return false;
    }
    try {
      this.socket.emit("sendMessage", message);
      return true;
    } catch (error) {
      console.error("Error sending message:", error);
      return false;
    }
  }

  sendStatusUpdate(status: UserStatus) {
    if (!this.currentSimulationId || !this.userId || !this.senderType) {
      console.warn("⚠️ Missing simulationId or data - cannot update status");
      return;
    }
    if (!this.socket || !this.socket.connected) {
      console.warn("⚠️ No socket connection - status not sent");
      return;
    }
    this.socket.emit("sendStatusUpdate", {
      simulationId: this.currentSimulationId,
      senderId: this.userId,
      senderType: this.senderType,
      status,
    });
  }

  requestHistory(simulationId: string) {
    if (!this.socket || !this.socket.connected) {
      console.warn("⚠️ No socket connection - cannot request history");
      return;
    }
    this.socket.emit("getHistory", { simulationId });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

const socketService = new ChatSocket(SERVERChat_URL);
export default socketService;