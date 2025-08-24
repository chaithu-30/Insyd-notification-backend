import { Server as SocketIOServer } from "socket.io";
import { createServer } from "http";

export let USE_WS = process.env.USE_WS !== "false";

let io: SocketIOServer | null = null;

export function configureSocketIO(
  httpServer: ReturnType<typeof createServer>,
  useWebSocket: boolean
) {
  if (useWebSocket) {
    USE_WS = true;
    io = new SocketIOServer(httpServer, { cors: { origin: "*" } });
    io.on("connection", (socket) => {
      socket.on("register", ({ userId }: { userId: string }) => {
        if (!userId) return;
        const room = `user:${userId}`;
        socket.join(room);
        socket.emit("registered", { room });
      });
    });
  }
}

export default io;
