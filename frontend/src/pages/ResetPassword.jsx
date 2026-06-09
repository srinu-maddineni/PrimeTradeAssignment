import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Key, Shield, ArrowRight, ArrowLeft } from "lucide-react";

const ResetPassword = () => {
    const { sendResetOtp, resetPassword, error, success, setError, setSuccess, clearMessages } = useAuth();
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [step, setStep] = useState(1); // 1 = Request code, 2 = Set new password
    const [submitting, setSubmitting] = useState(false);
    const [localError, setLocalError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        clearMessages();
    }, []);

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLocalError("");

        if (!email) {
            setLocalError("Please enter your email");
            return;
        }

        setSubmitting(true);
        const res = await sendResetOtp(email);
        setSubmitting(false);

        if (res.success) {
            setStep(2);
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setLocalError("");

        if (!otp || !newPassword) {
            setLocalError("Please fill in all fields");
            return;
        }

        if (newPassword.length < 6) {
            setLocalError("New password must be at least 6 characters long");
            return;
        }

        setSubmitting(true);
        const res = await resetPassword(email, otp, newPassword);
        setSubmitting(false);

        if (res.success) {
            setTimeout(() => {
                navigate("/login");
            }, 2000);
        }
    };

    return (
        <div style={styles.page}>
            <div className="glass-card animate-fade-in" style={styles.card}>
                <div style={styles.header}>
                    <h2 style={styles.title}>Reset password</h2>
                    <p style={styles.subtitle}>
                        {step === 1 
                            ? "Enter your email to receive a password reset code" 
                            : "Enter the code sent to your email and your new password"}
                    </p>
                </div>

                {(error || localError) && (
                    <div className="alert alert-error">
                        <span>{localError || error}</span>
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        <span>{success}</span>
                    </div>
                )}

                {step === 1 ? (
                    <form onSubmit={handleSendCode}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="email">Email Address</label>
                            <div style={styles.inputWrapper}>
                                <Mail size={18} style={styles.inputIcon} />
                                <input
                                    id="email"
                                    type="email"
                                    className="form-input"
                                    placeholder="name@domain.com"
                                    style={styles.input}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={styles.actionBtn}
                            disabled={submitting}
                        >
                            {submitting ? "Sending code..." : "Send Reset Code"}
                            {!submitting && <ArrowRight size={16} />}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleReset}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="otp">Verification Code</label>
                            <div style={styles.inputWrapper}>
                                <Shield size={18} style={styles.inputIcon} />
                                <input
                                    id="otp"
                                    type="text"
                                    maxLength={4}
                                    className="form-input"
                                    placeholder="Enter 4-digit OTP"
                                    style={styles.input}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">New Password</label>
                            <div style={styles.inputWrapper}>
                                <Key size={18} style={styles.inputIcon} />
                                <input
                                    id="password"
                                    type="password"
                                    className="form-input"
                                    placeholder="••••••••"
                                    style={styles.input}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={styles.actionBtn}
                            disabled={submitting}
                        >
                            {submitting ? "Resetting password..." : "Reset Password"}
                        </button>
                    </form>
                )}

                <div style={styles.footer}>
                    <Link to="/login" style={styles.backLink}>
                        <ArrowLeft size={14} /> Back to Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
};

const styles = {
    page: {
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
    },
    card: {
        width: "100%",
        maxWidth: "420px",
        padding: "40px 32px",
    },
    header: {
        textAlign: "center",
        marginBottom: "28px",
    },
    title: {
        fontSize: "1.8rem",
        color: "#ffffff",
        marginBottom: "8px",
    },
    subtitle: {
        color: "var(--text-secondary)",
        fontSize: "0.95rem",
        lineHeight: "1.5",
    },
    inputWrapper: {
        position: "relative",
        display: "flex",
        alignItems: "center",
    },
    inputIcon: {
        position: "absolute",
        left: "14px",
        color: "var(--text-muted)",
        pointerEvents: "none",
    },
    input: {
        paddingLeft: "42px",
    },
    actionBtn: {
        width: "100%",
        padding: "12px",
        fontSize: "0.95rem",
        marginTop: "8px",
    },
    footer: {
        textAlign: "center",
        marginTop: "24px",
    },
    backLink: {
        color: "var(--text-muted)",
        textDecoration: "none",
        fontSize: "0.9rem",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        transition: "color 0.2s ease",
    },
};

export default ResetPassword;
