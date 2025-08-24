import express, { Request, Response } from "express";
import debug from "debug";
import createNotification from "../utils/createNotification";
import NotificationModel from "../model/notification";
import io from "../utils/socket-utils";

const app = express.Router();
const log = debug("app:mainRoute");

app.get("/health", (_req: Request, res: Response) =>
  res.json({ ok: true, ws: !!io })
);

app.post("/events", async (req: Request, res: Response) => {
  const { toUserId, type, message } = req.body || {};
  if (!toUserId) return res.status(400).json({ error: "toUserId required" });
  try {
    const n = await createNotification({
      toUserId: String(toUserId),
      type,
      message,
    });
    return res.status(201).json(n);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed to create notification" });
  }
});

// Fetch notifications (polling). Query: userId, since (ms), limit
app.get("/notifications", async (req: Request, res: Response) => {
  const userId = String(req.query.userId || "");
  if (!userId) {
    console.log("userId missing");
    return res.status(400).json({ error: "userId required" });
  }
  const since = Number(req.query.since || 0);
  const limit = Math.min(Number(req.query.limit || 20), 100);
  try {
    const query: any = { toUserId: userId };
    if (since > 0) query.createdAt = { $gt: since };
    const items = await NotificationModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.json({ items, now: Date.now() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed to fetch notifications" });
  }
});

// Mark one notification seen
app.post("/notifications/:id/ack", async (req: Request, res: Response) => {
  const id = req.params.id;
  try {
    const n = await NotificationModel.findOneAndUpdate(
      { id },
      { seen: true },
      { new: true }
    ).lean();
    if (!n) {
      console.log("notification not found for id: ", id);
      return res.status(404).json({ error: "not found" });
    } else {
      console.log("notification found: ", n);
    }
    return res.json({ ok: true, notification: n });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed to ack" });
  }
});

// Bulk mark seen for a user
app.post("/notifications/ack-all", async (req: Request, res: Response) => {
  const { userId } = req.body || {};
  if (!userId) return res.status(400).json({ error: "userId required" });
  try {
    const r = await NotificationModel.updateMany(
      { toUserId: String(userId), seen: false },
      { seen: true }
    );
    return res.json({ ok: true, modifiedCount: r.modifiedCount });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed to ack all" });
  }
});

// Seed demo data
app.post("/seed", async (req: Request, res: Response) => {
  const { toUserId = "u1", count = 3 } = req.body || {};
  const types = ["like", "comment", "follow"];
  const out: any[] = [];
  console.log("notifications send to:", toUserId);
  try {
    for (let i = 0; i < Number(count); i++) {
      const t = types[i % types.length];
      const n = await createNotification({
        toUserId: String(toUserId),
        type: t,
        message: `${t} event #${i + 1}`,
      });
      out.push(n);
    }
    return res.json({ ok: true, items: out });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed to seed" });
  }
});
export default app;
