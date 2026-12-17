
import cors from "cors";
import express from "express";

import noteRoutes from "./routes/notesRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";
import cookieParser from "cookie-parser";

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) return callback(null, true);

            if (
                process.env.NODE_ENV === "production" &&
                /^https:\/\/.*\.vercel\.app$/.test(origin)
            ) {
                return callback(null, true);
            }

            return callback(new Error("Origin not allowed by CORS"));
        },
        credentials: true,
    })
);

app.use(express.json());
app.use(cookieParser());
app.use(rateLimiter);

app.use("/api/auth", authRoutes);

// Ensure database is connected before handling notes API requests
app.use("/api/notes", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

app.use("/api/notes", noteRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Scribble API is running" });
});

export default app;
