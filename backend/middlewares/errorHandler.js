export const errorHandler = (err, req, res, next) => {
    console.error("Uncaught Error:", err);

    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    return res.status(statusCode).json({
        error: message,
        stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
    });
};
