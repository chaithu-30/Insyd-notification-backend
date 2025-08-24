import express from "express";
import dotenv from "dotenv";
import connectDatabase from "./config/db";
import cors, { CorsOptions } from "cors";
import logger from "morgan";
import debug from "debug";
import helmet from "helmet";
import { createServer } from "http";

// Import routes
import mainRoute from "./routes/mainRoute";
import { configureSocketIO } from "./utils/socket-utils";

const PORT = process.env.PORT || 4000;

dotenv.config();
const app = express();
const log = debug("app:server");
const httpServer = createServer(app);

const origins: string[] = [process.env.FRONTEND_URL || "http://localhost:4444"];
const corsOptions: CorsOptions = {
  allowedHeaders: "Content-Type",
  methods: "GET, POST, PUT, PATCH, DELETE",
  origin: origins,
};
app.use(cors(corsOptions));
app.use(logger("dev"));
app.use(helmet()); // secure apps by setting various HTTP headers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
connectDatabase();
configureSocketIO(httpServer, false);

// Routes
app.use("/", mainRoute);

// httpServer.listen(PORT, () => {
//   console.log("Server is running on port", PORT);
// });
app.listen(PORT, () => {
  console.log("Server is running on port", PORT);
});
