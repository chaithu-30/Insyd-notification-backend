import { model, Schema } from "mongoose";

export interface INotification extends Document {
  id: string; // nanoid (kept for compatibility)
  toUserId: string;
  type: string;
  message: string;
  createdAt: number;
  seen: boolean;
}

const NotificationSchema = new Schema<INotification>({
  id: { type: String, required: true, index: true, unique: true },
  toUserId: { type: String, required: true, index: true },
  type: { type: String, default: "generic" },
  message: { type: String, default: "New activity" },
  createdAt: { type: Number, default: () => Date.now(), index: true },
  seen: { type: Boolean, default: false },
});

const NotificationModel = model<INotification>(
  "Notification",
  NotificationSchema
);

export default NotificationModel;
