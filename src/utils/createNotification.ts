import { v4 as uuidv4 } from "uuid";
import NotificationModel from "../model/notification";
import io from "./socket-utils";

// Helper to create a notification in Mongo and emit via WS
export default async function createNotification({
  toUserId,
  type,
  message,
}: {
  toUserId: string;
  type?: string;
  message?: string;
}) {
  const notif = new NotificationModel({
    id: uuidv4(),
    toUserId,
    type: type || "generic",
    message: message || "New activity",
    createdAt: Date.now(),
    seen: false,
  });
  await notif.save();
  if (io) {
    io.to(`user:${toUserId}`).emit("notification", notif.toObject());
  }
  return notif.toObject();
}
