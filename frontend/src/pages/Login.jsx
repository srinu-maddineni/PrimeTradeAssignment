import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, ArrowRight, Eye, EyeOff } from "lucide-react";

const Login = () => {
    const { login, error, success, clearMessages } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [localError, setLocalError] = useState("");
    
    const navigate = useNavigate();

    useEffect(() => {
        clearMessages();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError("");
        if (!email || !password) {
            setLocalError("Please enter email and password");
            return;
        }

        setSubmitting(true);
        const result = await login(email, password);
        setSubmitting(false);

        if (result.success) {
            navigate("/");
        }
    };

    return (
        <div style={styles.page}>
            <div className="glass-card animate-fade-in" style={styles.card}>
                <div style={styles.header}>
                    <h2 style={styles.title}>Welcome back</h2>
                    <p style={styles.subtitle}>Access your Primetrade workspace console</p>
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

                <form onSubmit={handleSubmit}>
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

                    <div className="form-group">
                        <div style={styles.labelRow}>
                            <label className="form-label" htmlFor="password">Password</label>
                            <Link to="/forgot-password" style={styles.forgotLink}>Forgot password?</Link>
                        </div>
                        <div style={styles.inputWrapper}>
                            <Lock size={18} style={styles.inputIcon} />
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                className="form-input"
                                placeholder="••••••••"
                                style={styles.input}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                style={styles.eyeButton}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={styles.submitBtn}
                        disabled={submitting}
                    >
                        {submitting ? "Signing in..." : "Sign In"}
                        {!submitting && <ArrowRight size={16} />}
                    </button>
                </form>

                <div style={styles.footer}>
                    <span style={styles.footerText}>New to Primetrade?</span>
                    <Link to="/register" style={styles.footerLink}>Create an account</Link>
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
        marginBottom: "32px",
    },
    title: {
        fontSize: "2rem",
        color: "#ffffff",
        marginBottom: "8px",
    },
    subtitle: {
        color: "var(--text-secondary)",
        fontSize: "0.95rem",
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
        paddingRight: "42px",
    },
    eyeButton: {
        position: "absolute",
        right: "14px",
        background: "none",
        border: "none",
        color: "var(--text-muted)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    labelRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "8px",
    },
    forgotLink: {
        fontSize: "0.85rem",
        color: "var(--accent-blue)",
        textDecoration: "none",
    },
    submitBtn: {
        width: "100%",
        padding: "12px",
        fontSize: "1rem",
        marginTop: "8px",
    },
    footer: {
        display: "flex",
        justifyContent: "center",
        gap: "6px",
        marginTop: "24px",
        fontSize: "0.9rem",
    },
    footerText: {
        color: "var(--text-muted)",
    },
    footerLink: {
        color: "var(--accent-blue)",
        textDecoration: "none",
        fontWeight: "500",
    },
};

export default Login;
