import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { 
    Plus, Search, Filter, Calendar, AlertCircle, Clock, CheckCircle2, 
    Users, UserCheck, Trash2, Edit2, ShieldAlert, Award, FileText 
} from "lucide-react";

const Dashboard = () => {
    const { user } = useAuth();
    
    // Task States
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    
    // Filters & Pagination
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Users List (For Admin assignee dropdown)
    const [systemUsers, setSystemUsers] = useState([]);

    // Modal States
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState("create"); // "create" or "edit"
    const [editingTaskId, setEditingTaskId] = useState(null);
    const [taskTitle, setTaskTitle] = useState("");
    const [taskDesc, setTaskDesc] = useState("");
    const [taskStatus, setTaskStatus] = useState("pending");
    const [taskPriority, setTaskPriority] = useState("medium");
    const [taskAssignee, setTaskAssignee] = useState("");
    const [taskDueDate, setTaskDueDate] = useState("");

    // Message Banners
    const [alertMsg, setAlertMsg] = useState("");
    const [alertType, setAlertType] = useState("success");

    // Fetch Tasks
    const fetchTasks = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                limit: 10,
                status: statusFilter,
                priority: priorityFilter,
                search: searchQuery,
            };
            const res = await axios.get("/api/v1/tasks", { params });
            setTasks(res.data.tasks);
            setStats(res.data.stats);
            setTotalPages(res.data.pagination.totalPages);
        } catch (err) {
            triggerAlert(err.response?.data?.error || "Failed to load tasks", "error");
        } finally {
            setLoading(false);
        }
    };

    // Fetch System Users (Admin only)
    const fetchSystemUsers = async () => {
        if (user?.role !== "admin") return;
        try {
            const res = await axios.get("/api/v1/auth/users");
            setSystemUsers(res.data.users);
        } catch (err) {
            console.error("Failed to load system users", err);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [page, statusFilter, priorityFilter, searchQuery]);

    useEffect(() => {
        fetchSystemUsers();
    }, [user]);

    // Notification Helper
    const triggerAlert = (msg, type = "success") => {
        setAlertMsg(msg);
        setAlertType(type);
        setTimeout(() => setAlertMsg(""), 4000);
    };

    // Open Modal Helpers
    const openCreateModal = () => {
        setModalMode("create");
        setTaskTitle("");
        setTaskDesc("");
        setTaskStatus("pending");
        setTaskPriority("medium");
        setTaskAssignee(user.role === "admin" ? "" : user._id);
        setTaskDueDate("");
        setEditingTaskId(null);
        setShowModal(true);
    };

    const openEditModal = (task) => {
        setModalMode("edit");
        setEditingTaskId(task._id);
        setTaskTitle(task.title);
        setTaskDesc(task.description || "");
        setTaskStatus(task.status);
        setTaskPriority(task.priority);
        setTaskAssignee(task.assignedTo?._id || task.assignedTo || "");
        setTaskDueDate(task.dueDate ? task.dueDate.split("T")[0] : "");
        setShowModal(true);
    };

    // Submit Task Handler
    const handleTaskSubmit = async (e) => {
        e.preventDefault();
        if (!taskTitle) {
            triggerAlert("Title is required", "error");
            return;
        }

        const taskData = {
            title: taskTitle,
            description: taskDesc,
            status: taskStatus,
            priority: taskPriority,
            assignedTo: user.role === "admin" && taskAssignee ? taskAssignee : undefined,
            dueDate: taskDueDate || undefined,
        };

        try {
            if (modalMode === "create") {
                await axios.post("/api/v1/tasks", taskData);
                triggerAlert("Task created successfully!");
            } else {
                await axios.put(`/api/v1/tasks/${editingTaskId}`, taskData);
                triggerAlert("Task updated successfully!");
            }
            setShowModal(false);
            fetchTasks();
        } catch (err) {
            triggerAlert(err.response?.data?.error || "Failed to save task", "error");
        }
    };

    // Toggle Task Status Inline (Convenience action)
    const toggleTaskStatus = async (task) => {
        const nextStatusMap = {
            "pending": "in-progress",
            "in-progress": "completed",
            "completed": "pending"
        };
        const nextStatus = nextStatusMap[task.status];
        
        try {
            await axios.put(`/api/v1/tasks/${task._id}`, { status: nextStatus });
            triggerAlert(`Task status updated to ${nextStatus}`);
            fetchTasks();
        } catch (err) {
            triggerAlert(err.response?.data?.error || "Failed to update status", "error");
        }
    };

    // Delete Task Handler
    const handleDeleteTask = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;
        try {
            await axios.delete(`/api/v1/tasks/${id}`);
            triggerAlert("Task deleted successfully");
            fetchTasks();
        } catch (err) {
            triggerAlert(err.response?.data?.error || "Failed to delete task", "error");
        }
    };

    return (
        <main style={styles.dashboardContainer}>
            {/* Notification alert banner */}
            {alertMsg && (
                <div className={`alert alert-${alertType}`} style={styles.alertBanner}>
                    <span>{alertMsg}</span>
                </div>
            )}

            {/* Title Summary */}
            <div style={styles.heroSection}>
                <div>
                    <h1 style={styles.heroTitle}>
                        Console Panel
                    </h1>
                    <p style={styles.heroSubtitle}>
                        {user.role === "admin" 
                            ? "System-wide operations and workflow scheduling" 
                            : "Manage your personal assigned deliverables"}
                    </p>
                </div>
                <button onClick={openCreateModal} className="btn btn-primary">
                    <Plus size={18} />
                    <span>Create Task</span>
                </button>
            </div>

            {/* Stats Metrics Cards */}
            <div style={styles.statsGrid}>
                <div className="glass-card" style={styles.statCard}>
                    <div style={styles.statInfo}>
                        <span style={styles.statLabel}>Total Tasks</span>
                        <span style={styles.statVal}>{stats.total || 0}</span>
                    </div>
                    <div style={{ ...styles.statIcon, background: "rgba(59, 130, 246, 0.1)", color: "#3b82f6" }}>
                        <FileText size={20} />
                    </div>
                </div>

                <div className="glass-card" style={styles.statCard}>
                    <div style={styles.statInfo}>
                        <span style={styles.statLabel}>Pending Tasks</span>
                        <span style={styles.statVal}>{stats.pending || 0}</span>
                    </div>
                    <div style={{ ...styles.statIcon, background: "rgba(245, 158, 11, 0.1)", color: "#f59e0b" }}>
                        <Clock size={20} />
                    </div>
                </div>

                <div className="glass-card" style={styles.statCard}>
                    <div style={styles.statInfo}>
                        <span style={styles.statLabel}>Completed Tasks</span>
                        <span style={styles.statVal}>{stats.completed || 0}</span>
                    </div>
                    <div style={{ ...styles.statIcon, background: "rgba(16, 185, 129, 0.1)", color: "#10b981" }}>
                        <CheckCircle2 size={20} />
                    </div>
                </div>

                {user.role === "admin" ? (
                    <div className="glass-card" style={styles.statCard}>
                        <div style={styles.statInfo}>
                            <span style={styles.statLabel}>System Users</span>
                            <span style={styles.statVal}>{stats.totalUsers || 0}</span>
                        </div>
                        <div style={{ ...styles.statIcon, background: "rgba(139, 92, 246, 0.1)", color: "#8b5cf6" }}>
                            <Users size={20} />
                        </div>
                    </div>
                ) : (
                    <div className="glass-card" style={styles.statCard}>
                        <div style={styles.statInfo}>
                            <span style={styles.statLabel}>In Progress</span>
                            <span style={styles.statVal}>{stats.inProgress || 0}</span>
                        </div>
                        <div style={{ ...styles.statIcon, background: "rgba(6, 182, 212, 0.1)", color: "#06b6d4" }}>
                            <AlertCircle size={20} />
                        </div>
                    </div>
                )}
            </div>

            {/* Filter and Control Bar */}
            <div className="glass-card" style={styles.controlBar}>
                <div style={styles.searchWrapper}>
                    <Search size={18} style={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        style={styles.searchInput}
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>

                <div style={styles.filtersGroup}>
                    <div style={styles.filterItem}>
                        <Filter size={14} style={{ color: "var(--text-muted)" }} />
                        <select
                            style={styles.selectFilter}
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    <div style={styles.filterItem}>
                        <Filter size={14} style={{ color: "var(--text-muted)" }} />
                        <select
                            style={styles.selectFilter}
                            value={priorityFilter}
                            onChange={(e) => {
                                setPriorityFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All Priorities</option>
                            <option value="low">Low Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="high">High Priority</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Tasks Container */}
            {loading ? (
                <div style={styles.loadingSpinner}>Loading dashboard tasks...</div>
            ) : tasks.length === 0 ? (
                <div className="glass-card" style={styles.emptyContainer}>
                    <AlertCircle size={36} style={{ color: "var(--text-muted)", marginBottom: 12 }} />
                    <p style={{ color: "var(--text-secondary)" }}>No tasks match your filter criteria.</p>
                </div>
            ) : (
                <div style={styles.tasksWrapper}>
                    {tasks.map((task) => (
                        <div key={task._id} className="glass-card animate-fade-in" style={styles.taskItem}>
                            <div style={styles.taskMain}>
                                <div style={styles.taskTitleRow}>
                                    <h3 style={styles.taskTitle}>{task.title}</h3>
                                    <div style={styles.taskBadges}>
                                        <span style={getPriorityStyle(task.priority)} className="badge">
                                            {task.priority}
                                        </span>
                                        <button 
                                            onClick={() => toggleTaskStatus(task)} 
                                            style={getStatusStyle(task.status)} 
                                            className="badge"
                                            title="Click to toggle status"
                                        >
                                            {task.status}
                                        </button>
                                    </div>
                                </div>
                                <p style={styles.taskDesc}>{task.description || "No description provided."}</p>

                                <div style={styles.taskMeta}>
                                    {task.dueDate && (
                                        <span style={styles.metaItem}>
                                            <Calendar size={13} />
                                            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                        </span>
                                    )}
                                    {user.role === "admin" && task.assignedTo && (
                                        <span style={styles.metaItem}>
                                            <UserCheck size={13} />
                                            <span>Assigned: <strong>{task.assignedTo.name}</strong></span>
                                        </span>
                                    )}
                                    {task.createdBy && (
                                        <span style={styles.metaItem}>
                                            <Award size={13} />
                                            <span>Creator: {task.createdBy.name}</span>
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div style={styles.taskActions}>
                                <button 
                                    onClick={() => openEditModal(task)} 
                                    style={styles.actionBtn} 
                                    title="Edit Task"
                                >
                                    <Edit2 size={15} />
                                </button>
                                <button 
                                    onClick={() => handleDeleteTask(task._id)} 
                                    style={{ ...styles.actionBtn, color: "var(--error)" }}
                                    title="Delete Task"
                                >
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div style={styles.pagination}>
                    <button 
                        disabled={page === 1} 
                        onClick={() => setPage(p => Math.max(p - 1, 1))}
                        className="btn btn-secondary"
                        style={styles.pageBtn}
                    >
                        Prev
                    </button>
                    <span style={styles.pageIndicator}>Page {page} of {totalPages}</span>
                    <button 
                        disabled={page === totalPages} 
                        onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                        className="btn btn-secondary"
                        style={styles.pageBtn}
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Edit / Create Task Dialog Modal */}
            {showModal && (
                <div style={styles.modalOverlay}>
                    <div className="glass-card animate-fade-in" style={styles.modalContent}>
                        <h2 style={styles.modalHeader}>
                            {modalMode === "create" ? "Add New Workspace Task" : "Edit Workspace Task"}
                        </h2>
                        
                        <form onSubmit={handleTaskSubmit}>
                            <div className="form-group">
                                <label className="form-label">Task Title</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Enter title"
                                    value={taskTitle}
                                    onChange={(e) => setTaskTitle(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description (Optional)</label>
                                <textarea
                                    className="form-input"
                                    placeholder="Describe the scope of work..."
                                    style={styles.textarea}
                                    value={taskDesc}
                                    onChange={(e) => setTaskDesc(e.target.value)}
                                />
                            </div>

                            <div style={styles.formRow}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Status</label>
                                    <select
                                        className="form-input"
                                        value={taskStatus}
                                        onChange={(e) => setTaskStatus(e.target.value)}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </div>

                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Priority</label>
                                    <select
                                        className="form-input"
                                        value={taskPriority}
                                        onChange={(e) => setTaskPriority(e.target.value)}
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>

                            <div style={styles.formRow}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="form-label">Due Date</label>
                                    <input
                                        type="date"
                                        className="form-input"
                                        value={taskDueDate}
                                        onChange={(e) => setTaskDueDate(e.target.value)}
                                    />
                                </div>

                                {user.role === "admin" && (
                                    <div className="form-group" style={{ flex: 1 }}>
                                        <label className="form-label">Assignee</label>
                                        <select
                                            className="form-input"
                                            value={taskAssignee}
                                            onChange={(e) => setTaskAssignee(e.target.value)}
                                        >
                                            <option value="">Assign to self</option>
                                            {systemUsers.map((su) => (
                                                <option key={su._id} value={su._id}>
                                                    {su.name} ({su.role})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div style={styles.modalActions}>
                                <button 
                                    type="button" 
                                    onClick={() => setShowModal(false)} 
                                    className="btn btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {modalMode === "create" ? "Add Task" : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
};

// Styling helper functions
const getPriorityStyle = (priority) => {
    switch (priority) {
        case "high":
            return { background: "rgba(239, 68, 68, 0.15)", color: "#fca5a5", border: "1px solid rgba(239, 68, 68, 0.3)" };
        case "medium":
            return { background: "rgba(245, 158, 11, 0.15)", color: "#fcd34d", border: "1px solid rgba(245, 158, 11, 0.3)" };
        default:
            return { background: "rgba(59, 130, 246, 0.15)", color: "#93c5fd", border: "1px solid rgba(59, 130, 246, 0.3)" };
    }
};

const getStatusStyle = (status) => {
    switch (status) {
        case "completed":
            return { 
                background: "rgba(16, 185, 129, 0.15)", 
                color: "#34d399", 
                border: "1px solid rgba(16, 185, 129, 0.3)",
                cursor: "pointer"
            };
        case "in-progress":
            return { 
                background: "rgba(6, 182, 212, 0.15)", 
                color: "#22d3ee", 
                border: "1px solid rgba(6, 182, 212, 0.3)",
                cursor: "pointer"
            };
        default:
            return { 
                background: "rgba(148, 163, 184, 0.15)", 
                color: "#cbd5e1", 
                border: "1px solid rgba(148, 163, 184, 0.3)",
                cursor: "pointer"
            };
    }
};

const styles = {
    dashboardContainer: {
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "40px 24px",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "30px",
        position: "relative",
    },
    alertBanner: {
        position: "fixed",
        top: "24px",
        right: "24px",
        zIndex: 1000,
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
        maxWidth: "350px",
        animation: "fadeIn 0.3s ease",
    },
    heroSection: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
    },
    heroTitle: {
        fontSize: "2.4rem",
        color: "#ffffff",
        fontWeight: "800",
        marginBottom: "6px",
    },
    heroSubtitle: {
        color: "var(--text-secondary)",
        fontSize: "1rem",
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: "20px",
    },
    statCard: {
        padding: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
    },
    statInfo: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
    },
    statLabel: {
        fontSize: "0.85rem",
        color: "var(--text-secondary)",
        fontWeight: "500",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
    },
    statVal: {
        fontSize: "2rem",
        fontWeight: "700",
        color: "#ffffff",
        fontFamily: "var(--font-display)",
    },
    statIcon: {
        width: "44px",
        height: "44px",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    controlBar: {
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "16px",
    },
    searchWrapper: {
        position: "relative",
        display: "flex",
        alignItems: "center",
        flex: "1",
        minWidth: "260px",
    },
    searchIcon: {
        position: "absolute",
        left: "14px",
        color: "var(--text-muted)",
    },
    searchInput: {
        width: "100%",
        padding: "10px 16px 10px 42px",
        background: "rgba(8, 12, 20, 0.4)",
        border: "1px solid var(--border-color)",
        borderRadius: "8px",
        color: "#ffffff",
        outline: "none",
        fontSize: "0.95rem",
    },
    filtersGroup: {
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
    },
    filterItem: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "4px 12px",
        background: "rgba(8, 12, 20, 0.4)",
        border: "1px solid var(--border-color)",
        borderRadius: "8px",
    },
    selectFilter: {
        background: "transparent",
        border: "none",
        color: "var(--text-secondary)",
        fontSize: "0.9rem",
        outline: "none",
        cursor: "pointer",
    },
    loadingSpinner: {
        textAlign: "center",
        padding: "60px 0",
        color: "var(--text-secondary)",
        fontSize: "1.1rem",
    },
    emptyContainer: {
        textAlign: "center",
        padding: "80px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
    },
    tasksWrapper: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },
    taskItem: {
        padding: "24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "24px",
    },
    taskMain: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    },
    taskTitleRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
    },
    taskTitle: {
        fontSize: "1.25rem",
        color: "#ffffff",
        fontWeight: "600",
    },
    taskBadges: {
        display: "flex",
        gap: "8px",
    },
    taskDesc: {
        color: "var(--text-secondary)",
        fontSize: "0.95rem",
        lineHeight: "1.5",
        whiteSpace: "pre-wrap",
    },
    taskMeta: {
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "20px",
        marginTop: "6px",
    },
    metaItem: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "0.82rem",
        color: "var(--text-muted)",
    },
    taskActions: {
        display: "flex",
        gap: "8px",
    },
    actionBtn: {
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        background: "rgba(255, 255, 255, 0.04)",
        border: "1px solid var(--border-color)",
        color: "var(--text-secondary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.2s ease",
    },
    pagination: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "20px",
        marginTop: "10px",
    },
    pageBtn: {
        padding: "8px 16px",
        fontSize: "0.85rem",
    },
    pageIndicator: {
        fontSize: "0.9rem",
        color: "var(--text-secondary)",
    },
    modalOverlay: {
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(4, 6, 10, 0.8)",
        backdropFilter: "blur(6px)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
    },
    modalContent: {
        width: "100%",
        maxWidth: "520px",
        padding: "32px",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6)",
    },
    modalHeader: {
        fontSize: "1.6rem",
        color: "#ffffff",
        marginBottom: "24px",
        borderBottom: "1px solid var(--border-color)",
        paddingBottom: "12px",
    },
    formRow: {
        display: "flex",
        gap: "16px",
    },
    textarea: {
        minHeight: "100px",
        resize: "vertical",
    },
    modalActions: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "12px",
        marginTop: "24px",
        borderTop: "1px solid var(--border-color)",
        paddingTop: "16px",
    },
};

export default Dashboard;
