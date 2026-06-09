import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import swaggerSpec from "./docs/swagger.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Global Middlewares
app.use(helmet({
    contentSecurityPolicy: false, // Turn off CSP for dev Swagger page accessibility
}));

// CORS setup
const corsOptions = {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev")); // HTTP request logger

// Mounting Swagger UI Doc route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Mounting REST Route modules
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", taskRoutes);

// Health-check / Index route
app.get("/", (req, res) => {
    res.json({
        status: "success",
        message: "Primetrade Task Management API is running",
        docs: "/api-docs",
    });
});

// 404 Route handler
app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
});

// Global Error Handler
app.use(errorHandler);

// Start server listening
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
    console.log(`Interactive API documentation available at http://localhost:${PORT}/api-docs`);
});
