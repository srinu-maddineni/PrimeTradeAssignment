import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

// Configure axios defaults to send cookies automatically
axios.defaults.withCredentials = true;
// Prefix axios calls (Vite dev proxy forwards /api to port 5000)
const API_URL = "/api/v1/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Clear messages helper
    const clearMessages = () => {
        setError("");
        setSuccess("");
    };

    // Load user profile on initial mount
    const checkUserSession = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/me`);
            if (res.data && res.data.user) {
                setUser(res.data.user);
            }
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkUserSession();
    }, []);

    // Registration Handler
    const register = async (name, email, password, role = "user") => {
        clearMessages();
        try {
            const res = await axios.post(`${API_URL}/register`, { name, email, password, role });
            setUser(res.data.user);
            setSuccess("Account created successfully!");
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || "Registration failed. Try again.";
            setError(msg);
            return { success: false, error: msg };
        }
    };

    // Login Handler
    const login = async (email, password) => {
        clearMessages();
        try {
            const res = await axios.post(`${API_URL}/login`, { email, password });
            setUser(res.data.user);
            setSuccess("Logged in successfully!");
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || "Invalid credentials.";
            setError(msg);
            return { success: false, error: msg };
        }
    };

    // Logout Handler
    const logout = async () => {
        clearMessages();
        try {
            await axios.post(`${API_URL}/logout`);
            setUser(null);
            setSuccess("Logged out successfully.");
        } catch (err) {
            setError("Failed to logout.");
        }
    };

    // Send Email Verification Code
    const sendOtp = async () => {
        clearMessages();
        try {
            const res = await axios.post(`${API_URL}/send-otp`);
            setSuccess(res.data.message || "OTP code sent to email.");
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || "Failed to send code.";
            setError(msg);
            return { success: false, error: msg };
        }
    };

    // Verify OTP Code
    const verifyEmail = async (otp) => {
        clearMessages();
        try {
            const res = await axios.post(`${API_URL}/verify-email`, { otp });
            // Refresh user session data to update isVerified state
            await checkUserSession();
            setSuccess(res.data.message || "Email verified successfully!");
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || "Verification failed.";
            setError(msg);
            return { success: false, error: msg };
        }
    };

    // Send Password Reset OTP
    const sendResetOtp = async (email) => {
        clearMessages();
        try {
            const res = await axios.post(`${API_URL}/send-reset-otp`, { email });
            setSuccess(res.data.message || "Password reset code sent to email.");
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || "Failed to send reset code.";
            setError(msg);
            return { success: false, error: msg };
        }
    };

    // Reset Password Handler
    const resetPassword = async (email, otp, newPassword) => {
        clearMessages();
        try {
            const res = await axios.post(`${API_URL}/reset-password`, { email, otp, newPassword });
            setSuccess(res.data.message || "Password has been updated. You can login now.");
            return { success: true };
        } catch (err) {
            const msg = err.response?.data?.error || "Reset password failed.";
            setError(msg);
            return { success: false, error: msg };
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                error,
                success,
                setError,
                setSuccess,
                clearMessages,
                register,
                login,
                logout,
                sendOtp,
                verifyEmail,
                sendResetOtp,
                resetPassword,
                checkUserSession,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }
    return context;
};
