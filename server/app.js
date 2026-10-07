// The Express app, shared by:
//   - server.js            -> local development (npm run server)
//   - functions/api.js     -> Netlify Function in production
import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from "@clerk/express";
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";
import showRouter from "./routes/showRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import userRouter from "./routes/userRoutes.js";
import { stripeWebhooks } from "./controllers/stripeWebhooks.js";

const app = express();

// Health check: open /api/health in the browser to test the deployment
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({ success: true, server: "running", database: "connected" });
  } catch (error) {
    res.status(500).json({
      success: false,
      server: "running",
      database: "NOT connected",
      message: error.message,
    });
  }
});

app.get("/", (req, res) => res.send("Server is Live!"));

// Make sure the database is connected before handling any other request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).json({
      success: false,
      message: "Database connection failed. Please try again shortly.",
    });
  }
});

// Stripe Webhooks Route (needs the raw body, so it comes before express.json)
app.use(
  "/api/stripe",
  express.raw({ type: "application/json" }),
  stripeWebhooks
);

// Middleware
app.use(express.json());

// On Netlify the request body arrives already read (as raw bytes), so
// express.json() skips it. Parse it here. Locally this does nothing.
app.use(function parseBufferedJsonBody(req, res, next) {
  if (!Buffer.isBuffer(req.body)) return next();

  const raw = req.body;
  const isJson = (req.headers["content-type"] || "").includes("json");
  if (raw.length === 0) {
    req.body = {};
    return next();
  }
  if (!isJson) return next();

  try {
    req.body = JSON.parse(raw.toString("utf8"));
    next();
  } catch {
    res.status(400).json({ success: false, message: "Invalid JSON body" });
  }
});

app.use(cors());
app.use(clerkMiddleware());

// Debug: print why Clerk could not identify the user on a request
app.use((req, res, next) => {
  if (req.headers.authorization) {
    const { userId, sessionStatus } = req.auth();
    if (!userId) {
      console.log(
        `[clerk] ${req.method} ${req.originalUrl} -> NO USER | ` +
          `status=${res.getHeader("x-clerk-auth-status") || "-"} ` +
          `reason=${res.getHeader("x-clerk-auth-reason") || "-"} ` +
          `session=${sessionStatus || "-"} ` +
          `${res.getHeader("x-clerk-auth-message") || ""}`
      );
    }
  }
  next();
});

// API Routes
app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/show", showRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/admin", adminRouter);
app.use("/api/user", userRouter);

// Unknown API route
app.use("/api", (req, res) =>
  res.status(404).json({ success: false, message: "API route not found" })
);

export default app;
