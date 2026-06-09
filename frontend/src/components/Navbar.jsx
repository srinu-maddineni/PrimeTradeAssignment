import React from "react";
import { useAuth } from "../context/AuthContext";
import { LogOut, User, CheckCircle, ShieldAlert, Award } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <header style={styles.header}>
            <div style={styles.container}>
                <div style={styles.brand}>
                    <Link to="/" style={styles.logo}>
                        Primetrade<span style={styles.logoDot}>.ai</span>
                    </Link>
                    <span style={styles.divider}>/</span>
                    <span style={styles.appTitle}>Console</span>
                </div>

                <div style={styles.userSection}>
                    <div style={styles.profileSummary}>
                        <div style={styles.avatar}>
                            <User size={16} />
                        </div>
                        <div style={styles.userInfo}>
                            <span style={styles.userName}>{user.name}</span>
                            <span style={styles.userEmail}>{user.email}</span>
                        </div>
                    </div>

                    <div style={styles.badges}>
                        {user.role === "admin" ? (
                            <span className="badge badge-admin">
                                <Award size={11} style={{ marginRight: 4 }} /> Admin
                            </span>
                        ) : (
                            <span className="badge badge-user">User</span>
                        )}

                        {user.isVerified ? (
                            <span className="badge badge-verified" title="Email Verified">
                                <CheckCircle size={11} style={{ marginRight: 4 }} /> Verified
                            </span>
                        ) : (
                            <span className="badge badge-unverified" title="Verification Required">
                                <ShieldAlert size={11} style={{ marginRight: 4 }} /> Unverified
                            </span>
                        )}
                    </div>

                    <button onClick={logout} className="btn btn-secondary" style={styles.logoutBtn}>
                        <LogOut size={15} />
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

const styles = {
    header: {
        borderBottom: "1px solid var(--border-color)",
        background: "rgba(8, 12, 20, 0.6)",
        backdropFilter: "var(--glass-backdrop)",
        position: "sticky",
        top: 0,
        zIndex: 100,
        width: "100%",
    },
    container: {
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
    },
    brand: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },
    logo: {
        fontFamily: "var(--font-display)",
        fontSize: "1.4rem",
        fontWeight: "800",
        color: "#ffffff",
        textDecoration: "none",
        letterSpacing: "-0.03em",
    },
    logoDot: {
        color: "var(--accent-blue)",
    },
    divider: {
        color: "var(--text-muted)",
        fontWeight: "300",
    },
    appTitle: {
        color: "var(--text-secondary)",
        fontSize: "0.95rem",
        fontWeight: "500",
        letterSpacing: "0.05em",
        textTransform: "uppercase",
    },
    userSection: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
        flexWrap: "wrap",
    },
    profileSummary: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        borderRight: "1px solid var(--border-color)",
        paddingRight: "16px",
    },
    avatar: {
        width: "32px",
        height: "32px",
        borderRadius: "50%",
        background: "rgba(59, 130, 246, 0.15)",
        border: "1px solid rgba(59, 130, 246, 0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--accent-blue)",
    },
    userInfo: {
        display: "flex",
        flexDirection: "column",
    },
    userName: {
        fontSize: "0.9rem",
        fontWeight: "600",
        color: "var(--text-primary)",
        lineHeight: "1.2",
    },
    userEmail: {
        fontSize: "0.75rem",
        color: "var(--text-muted)",
    },
    badges: {
        display: "flex",
        gap: "8px",
    },
    logoutBtn: {
        padding: "8px 14px",
        fontSize: "0.85rem",
    },
};

export default Navbar;
