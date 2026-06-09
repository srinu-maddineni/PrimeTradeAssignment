import express from "express";
import {
    registerUser,
    login,
    logout,
    sendOtp,
    verifyEmail,
    sendResetOtp,
    resetPassword,
    getMe,
    getUsers,
} from "../controllers/authController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { authorizeRoles } from "../middlewares/roleMiddleware.js";
import {
    registerValidator,
    loginValidator,
    resetPasswordValidator,
} from "../validators/authValidator.js";

const router = express.Router();

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 default: user
 *     responses:
 *       201:
 *         description: Registered successfully
 *       400:
 *         description: Validation error or user exists
 */
router.post("/register", registerValidator, registerUser);

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Authenticate user & get token cookie
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid credentials
 */
router.post("/login", loginValidator, login);

/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: Clear authentication cookies
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Logout successful
 */
router.post("/logout", logout);

/**
 * @swagger
 * /api/v1/auth/send-otp:
 *   post:
 *     summary: Send email verification OTP
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: OTP sent
 *       401:
 *         description: Unauthorized
 */
router.post("/send-otp", authMiddleware, sendOtp);

/**
 * @swagger
 * /api/v1/auth/verify-email:
 *   post:
 *     summary: Verify email using received OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [otp]
 *             properties:
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: Verified successfully
 *       400:
 *         description: Invalid/expired OTP
 */
router.post("/verify-email", authMiddleware, verifyEmail);

/**
 * @swagger
 * /api/v1/auth/send-reset-otp:
 *   post:
 *     summary: Send password reset verification OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reset OTP sent
 */
router.post("/send-reset-otp", sendResetOtp);

/**
 * @swagger
 * /api/v1/auth/reset-password:
 *   post:
 *     summary: Reset password with OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp, newPassword]
 *             properties:
 *               email:
 *                 type: string
 *               otp:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Invalid details/OTP
 */
router.post("/reset-password", resetPasswordValidator, resetPassword);

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Retrieve currently logged-in user profile
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: User profile retrieved
 *       401:
 *         description: Unauthorized
 */
router.get("/me", authMiddleware, getMe);

/**
 * @swagger
 * /api/v1/auth/users:
 *   get:
 *     summary: Retrieve list of all users (Admin only)
 *     tags: [Admin Actions]
 *     responses:
 *       200:
 *         description: List of users retrieved
 *       403:
 *         description: Access forbidden for non-admins
 */
router.get("/users", authMiddleware, authorizeRoles("admin"), getUsers);

export default router;
