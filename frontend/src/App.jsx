import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";

// Protected Route Component to enforce session verification and email verification
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={styles.spinnerWrapper}>
                <div style={styles.spinner}></div>
                <p style={styles.spinnerText}>Verifying secure connection...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Force email verification if they haven't verified yet
    if (!user.isVerified) {
        return <Navigate to="/verify" replace />;
    }

    return children;
};

// Route wrapper specifically for the verification page
const VerificationRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div style={styles.spinnerWrapper}>
                <div style={styles.spinner}></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.isVerified) {
        return <Navigate to="/" replace />;
    }

    return children;
};

// Route wrapper for public pages (Login/Register/Reset) that redirects logged-in users to home
const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return null;

    if (user) {
        return <Navigate to="/" replace />;
    }

    return children;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <div style={styles.appWrapper}>
                    <Navbar />
                    <div style={styles.mainContent}>
                        <Routes>
                            {/* Public Auth Routes */}
                            <Route 
                                path="/login" 
                                element={<PublicRoute><Login /></PublicRoute>} 
                            />
                            <Route 
                                path="/register" 
                                element={<PublicRoute><Register /></PublicRoute>} 
                            />
                            <Route 
                                path="/forgot-password" 
                                element={<PublicRoute><ResetPassword /></PublicRoute>} 
                            />

                            {/* Verification Route */}
                            <Route 
                                path="/verify" 
                                element={<VerificationRoute><VerifyEmail /></VerificationRoute>} 
                            />

                            {/* Main Protected Dashboard */}
                            <Route 
                                path="/" 
                                element={<ProtectedRoute><Dashboard /></ProtectedRoute>} 
                            />

                            {/* Catch-all route */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </div>
                </div>
            </Router>
        </AuthProvider>
    );
}

const styles = {
    appWrapper: {
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
    },
    mainContent: {
        display: "flex",
        flexDirection: "column",
        flex: 1,
        width: "100%",
    },
    spinnerWrapper: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
        minHeight: "100vh",
        background: "#080c14",
    },
    spinner: {
        width: "50px",
        height: "50px",
        borderRadius: "50%",
        border: "3px solid rgba(59, 130, 246, 0.15)",
        borderTopColor: "var(--accent-blue)",
        animation: "spin 1s linear infinite",
    },
    spinnerText: {
        color: "var(--text-secondary)",
        fontSize: "1rem",
        marginTop: "16px",
    },
};

// Add standard keyframe for loading spinner injection
if (typeof document !== "undefined") {
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = `
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(styleSheet);
}

export default App;
