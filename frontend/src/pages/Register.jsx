import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, User, ArrowRight, Shield } from "lucide-react";

const Register = () => {
    const { register, error, success, clearMessages } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("user");
    const [submitting, setSubmitting] = useState(false);
    const [localError, setLocalError] = useState("");
    
    const navigate = useNavigate();

    useEffect(() => {
        clearMessages();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError("");

        if (!name || !email || !password) {
            setLocalError("Please enter all required fields");
            return;
        }

        if (password.length < 6) {
            setLocalError("Password must be at least 6 characters long");
            return;
        }

        setSubmitting(true);
        const result = await register(name, email, password, role);
        setSubmitting(false);

        if (result.success) {
            // After successful registration, navigate to dashboard (where it will prompt to verify if not verified)
            navigate("/");
        }
    };

    return (
        <div style={styles.page}>
            <div className="glass-card animate-fade-in" style={styles.card}>
                <div style={styles.header}>
                    <h2 style={styles.title}>Create account</h2>
                    <p style={styles.subtitle}>Register your credentials to start managing tasks</p>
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
                        <label className="form-label" htmlFor="name">Full Name</label>
                        <div style={styles.inputWrapper}>
                            <User size={18} style={styles.inputIcon} />
                            <input
                                id="name"
                                type="text"
                                className="form-input"
                                placeholder="John Doe"
                                style={styles.input}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>
                    </div>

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
                        <label className="form-label" htmlFor="password">Password</label>
                        <div style={styles.inputWrapper}>
                            <Lock size={18} style={styles.inputIcon} />
                            <input
                                id="password"
                                type="password"
                                className="form-input"
                                placeholder="••••••••"
                                style={styles.input}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="role">Assign System Role</label>
                        <div style={styles.inputWrapper}>
                            <Shield size={18} style={styles.inputIcon} />
                            <select
                                id="role"
                                className="form-input"
                                style={styles.select}
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="user" style={styles.option}>Standard Workspace User</option>
                                <option value="admin" style={styles.option}>System Administrator (RBAC)</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={styles.submitBtn}
                        disabled={submitting}
                    >
                        {submitting ? "Creating account..." : "Sign Up"}
                        {!submitting && <ArrowRight size={16} />}
                    </button>
                </form>

                <div style={styles.footer}>
                    <span style={styles.footerText}>Already have an account?</span>
                    <Link to="/login" style={styles.footerLink}>Sign in</Link>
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
    },
    select: {
        paddingLeft: "42px",
        appearance: "none",
        cursor: "pointer",
    },
    option: {
        background: "#080c14",
        color: "#ffffff",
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

export default Register;
