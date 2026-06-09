import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Mail, CheckCircle, ShieldCheck, ArrowRight, RefreshCw } from "lucide-react";

const VerifyEmail = () => {
    const { user, sendOtp, verifyEmail, error, success, setError, setSuccess, clearMessages } = useAuth();
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [sending, setSending] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);

    const navigate = useNavigate();

    // Redirect user if they are already verified or not logged in
    useEffect(() => {
        if (!user) {
            navigate("/login");
        } else if (user.isVerified) {
            navigate("/");
        }
        clearMessages();
    }, [user]);

    // Resend countdown timer
    useEffect(() => {
        let interval;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    const handleSendOtp = async () => {
        setSending(true);
        const res = await sendOtp();
        setSending(false);
        if (res.success) {
            setOtpSent(true);
            setResendTimer(60); // 1 minute cooldown
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        if (otp.length !== 4) {
            setError("OTP must be a 4-digit code");
            return;
        }

        setVerifying(true);
        const res = await verifyEmail(otp);
        setVerifying(false);

        if (res.success) {
            setTimeout(() => {
                navigate("/");
            }, 1500);
        }
    };

    if (!user) return null;

    return (
        <div style={styles.page}>
            <div className="glass-card animate-fade-in" style={styles.card}>
                <div style={styles.iconWrapper}>
                    <Mail size={40} style={styles.icon} />
                </div>

                <div style={styles.header}>
                    <h2 style={styles.title}>Verify your email</h2>
                    <p style={styles.subtitle}>
                        A 4-digit code is required to verify ownership of <strong>{user.email}</strong>.
                    </p>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        <span>{success}</span>
                    </div>
                )}

                {!otpSent ? (
                    <div style={styles.triggerSection}>
                        <p style={styles.notice}>
                            Before you can access the dashboard, you must verify your email address. 
                            Click below to request your verification code.
                        </p>
                        <button
                            onClick={handleSendOtp}
                            className="btn btn-primary"
                            style={styles.actionBtn}
                            disabled={sending}
                        >
                            {sending ? "Sending code..." : "Request Verification Code"}
                            {!sending && <ArrowRight size={16} />}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleVerify}>
                        <div className="form-group" style={{ textAlign: "center" }}>
                            <label className="form-label" style={{ marginBottom: "12px" }}>
                                Enter 4-Digit Code
                            </label>
                            <input
                                type="text"
                                maxLength={4}
                                className="form-input"
                                placeholder="0 0 0 0"
                                style={styles.otpInput}
                                value={otp}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "");
                                    setOtp(val);
                                }}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={styles.actionBtn}
                            disabled={verifying}
                        >
                            {verifying ? "Verifying..." : "Verify Code"}
                        </button>

                        <div style={styles.resendSection}>
                            <span style={styles.resendText}>Didn't receive the code?</span>
                            <button
                                type="button"
                                style={styles.resendBtn}
                                onClick={handleSendOtp}
                                disabled={resendTimer > 0 || sending}
                            >
                                {resendTimer > 0 ? (
                                    `Resend in ${resendTimer}s`
                                ) : (
                                    <>
                                        <RefreshCw size={12} /> Resend OTP
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                )}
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
        maxWidth: "440px",
        padding: "40px 32px",
        textAlign: "center",
    },
    iconWrapper: {
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        background: "rgba(59, 130, 246, 0.1)",
        border: "1px solid rgba(59, 130, 246, 0.2)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 24px auto",
    },
    icon: {
        color: "var(--accent-blue)",
    },
    header: {
        marginBottom: "24px",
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
    triggerSection: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },
    notice: {
        color: "var(--text-muted)",
        fontSize: "0.9rem",
        lineHeight: "1.5",
    },
    actionBtn: {
        width: "100%",
        padding: "12px",
        fontSize: "0.95rem",
    },
    otpInput: {
        fontSize: "2rem",
        letterSpacing: "12px",
        textAlign: "center",
        width: "180px",
        margin: "0 auto",
        padding: "8px 0",
        fontWeight: "bold",
    },
    resendSection: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        marginTop: "20px",
        fontSize: "0.85rem",
    },
    resendText: {
        color: "var(--text-muted)",
    },
    resendBtn: {
        background: "none",
        border: "none",
        color: "var(--accent-blue)",
        cursor: "pointer",
        fontWeight: "500",
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
    },
};

export default VerifyEmail;
