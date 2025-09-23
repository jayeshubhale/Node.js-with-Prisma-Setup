import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "path";

import corsConfig from "./utils/cors";
import { errorHandler } from "./middleware/errorHandlerMiddleware";
import { notFoundOrMethodHandler } from "./middleware/notFoundMiddleware";
import { loadRoutes } from "./loaders/routeLoader";

dotenv.config();

const app = express();

// ========================
// Middleware
// ========================
app.use(morgan("dev"));
app.use(morgan(":method :url :status :response-time ms - :res[content-length]"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(cors(corsConfig));
app.use(cookieParser());

// ========================
// File Serving (uploads)
// ========================
app.use("/uploads", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*"); // or your frontend domain
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  next();
});

app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// ========================
loadRoutes(app);

// ========================
// Fallbacks & Error Handlers
// ========================
app.use(notFoundOrMethodHandler);
app.use(errorHandler);

// ========================
// Server Config
// ========================
export const isDev = process.env.NODE_ENV === "development";
const PORT = parseInt(process.env.PORT || "3000", 10);
const SERVER = process.env.SERVER || "localhost";

app.listen(PORT, SERVER, () => {
  console.log(`🚀 Server running on: http://${SERVER}:${PORT}`);
});





