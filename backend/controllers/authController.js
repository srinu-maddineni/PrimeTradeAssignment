import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import transporter from "../config/mailer.js";

const createToken = (res, userId) => {
    const token = jwt.sign({ _id: userId }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24, // 1 day
    });
    return token;
};

const sendOtpEmail = async (email, otp, name) => {
    try {
        await transporter.sendMail({
            from: `"Primetrade Admin" <${process.env.EMAIL_SENDER}>`,
            to: email,
            subject: "Verify Your Email - Primetrade Dashboard",
            html: `
            <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; background-color: #ffffff;">
                <h2 style="color: #0f172a; margin-bottom: 10px;">Welcome, ${name}!</h2>
                <p style="color: #475569; font-size: 16px; line-height: 1.5;">Thank you for registering at Primetrade. Please use the verification code below to confirm your email address.</p>
                <div style="background-color: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0; padding: 20px; text-align: center; margin: 25px 0;">
                    <span style="font-size: 32px; font-weight: bold; color: #3b82f6; letter-spacing: 4px;">${otp}</span>
                </div>
                <p style="color: #475569; font-size: 14px;">This code will expire in <strong>5 minutes</strong>.</p>
                <p style="color: #94a3b8; font-size: 12px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px;">This is an automated email. Please do not reply.</p>
            </div>
            `,
        });
    } catch (error) {
        console.error("Error sending OTP email:", error);
        throw new Error("Failed to send verification email");
    }
};

const sendResetOtpEmail = async (email, otp, name) => {
    try {
        await transporter.sendMail({
            from: `"Primetrade Admin" <${process.env.EMAIL_SENDER}>`,
            to: email,
            subject: "Reset Password OTP - Primetrade Dashboard",
            html: `
            <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border-radius: 12px; border: 1px solid #e2e8f0; background-color: #ffffff;">
                <h2 style="color: #0f172a; margin-bottom: 10px;">Password Reset Request</h2>
                <p style="color: #475569; font-size: 16px; line-height: 1.5;">Hello ${name}, we received a request to reset your account password. Use the verification code below to set a new password.</p>
                <div style="background-color: #fff1f2; border-radius: 8px; border: 1px solid #ffe4e6; padding: 20px; text-align: center; margin: 25px 0;">
                    <span style="font-size: 32px; font-weight: bold; color: #e11d48; letter-spacing: 4px;">${otp}</span>
                </div>
                <p style="color: #475569; font-size: 14px;">This code will expire in <strong>15 minutes</strong>.</p>
                <p style="color: #94a3b8; font-size: 12px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px;">If you did not request a password reset, please ignore this email.</p>
            </div>
            `,
        });
    } catch (error) {
        console.error("Error sending Reset OTP email:", error);
        throw new Error("Failed to send reset password email");
    }
};

export const registerUser = async (req, res, next) => {
    const { name, email, password, role } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists with this email address" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // First user registered is an admin automatically (optional enhancement for convenience, 
        // but we'll respect request parameter 'role' or fall back to user)
        const chosenRole = role === "admin" ? "admin" : "user";

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: chosenRole,
        });

        const token = createToken(res, user._id);
        const userData = user.toObject();
        delete userData.password;

        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: userData,
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const token = createToken(res, user._id);
        const userData = user.toObject();
        delete userData.password;

        return res.status(200).json({
            message: "Logged in successfully",
            token,
            user: userData,
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
        });
        return res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        next(error);
    }
};

export const sendOtp = async (req, res, next) => {
    try {
        const user = req.user;
        if (user.isVerified) {
            return res.status(400).json({ error: "Email is already verified" });
        }

        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 1000 * 60 * 5; // 5 minutes

        await user.save();
        
        try {
            await sendOtpEmail(user.email, otp, user.name);
            return res.status(200).json({ message: "Verification code sent to your email" });
        } catch (mailError) {
            console.error("SMTP Mailer Error:", mailError.message);
            return res.status(500).json({ error: "Failed to send verification email. Please check your SMTP configuration." });
        }
    } catch (error) {
        next(error);
    }
};

export const verifyEmail = async (req, res, next) => {
    const { otp } = req.body;
    if (!otp) {
        return res.status(400).json({ error: "Please enter the OTP" });
    }
    try {
        const user = req.user;
        if (user.isVerified) {
            return res.status(400).json({ error: "Email is already verified" });
        }

        if (!user.otp || user.otp !== otp) {
            return res.status(400).json({ error: "Invalid verification code" });
        }

        if (user.otpExpire < Date.now()) {
            return res.status(400).json({ error: "Verification code has expired" });
        }

        user.isVerified = true;
        user.otp = "";
        user.otpExpire = 0;

        await user.save();
        return res.status(200).json({ message: "Email verified successfully" });
    } catch (error) {
        next(error);
    }
};

export const sendResetOtp = async (req, res, next) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: "Please enter your email" });
    }
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "User not found" });
        }

        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        user.resetOtp = otp;
        user.resetOtpExpire = Date.now() + 1000 * 60 * 15; // 15 minutes

        await user.save();
        
        try {
            await sendResetOtpEmail(user.email, otp, user.name);
            return res.status(200).json({ message: "Reset OTP sent successfully" });
        } catch (mailError) {
            console.error("SMTP Mailer Error:", mailError.message);
            return res.status(500).json({ error: "Failed to send password reset email. Please check your SMTP configuration." });
        }
    } catch (error) {
        next(error);
    }
};

export const resetPassword = async (req, res, next) => {
    const { email, otp, newPassword } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "User not found" });
        }

        if (!user.resetOtp || user.resetOtp !== otp) {
            return res.status(400).json({ error: "Invalid reset OTP" });
        }

        if (user.resetOtpExpire < Date.now()) {
            return res.status(400).json({ error: "Reset OTP has expired" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.password = hashedPassword;
        user.resetOtp = "";
        user.resetOtpExpire = 0;

        await user.save();
        return res.status(200).json({ message: "Password reset successfully" });
    } catch (error) {
        next(error);
    }
};

export const getMe = async (req, res, next) => {
    try {
        return res.status(200).json({ user: req.user });
    } catch (error) {
        next(error);
    }
};

// Admin operation: Fetch all users to list in task assignee select inputs
export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find({}).select("name email role isVerified");
        return res.status(200).json({ users });
    } catch (error) {
        next(error);
    }
};
