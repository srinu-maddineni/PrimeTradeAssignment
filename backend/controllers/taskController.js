import Task from "../models/Task.js";
import User from "../models/User.js";

// Helper to check ownership or admin role
const canManageTask = (task, user) => {
    return user.role === "admin" || 
           task.assignedTo.toString() === user._id.toString() || 
           task.createdBy.toString() === user._id.toString();
};

export const createTask = async (req, res, next) => {
    const { title, description, status, priority, assignedTo, dueDate } = req.body;
    try {
        let assigneeId = req.user._id;

        // If admin specifies an assignee, verify the assignee exists
        if (req.user.role === "admin" && assignedTo) {
            const assigneeExists = await User.findById(assignedTo);
            if (!assigneeExists) {
                return res.status(404).json({ error: "Assigned user not found" });
            }
            assigneeId = assignedTo;
        }

        const task = await Task.create({
            title,
            description,
            status: status || "pending",
            priority: priority || "medium",
            assignedTo: assigneeId,
            createdBy: req.user._id,
            dueDate,
        });

        const populatedTask = await Task.findById(task._id)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role");

        return res.status(201).json({
            message: "Task created successfully",
            task: populatedTask,
        });
    } catch (error) {
        next(error);
    }
};

export const getTasks = async (req, res, next) => {
    const { status, priority, search, page = 1, limit = 10 } = req.query;
    try {
        const query = {};

        // If NOT admin, restrict tasks to those assigned to or created by the user
        if (req.user.role !== "admin") {
            query.$or = [
                { assignedTo: req.user._id },
                { createdBy: req.user._id }
            ];
        }

        // Apply filters
        if (status) {
            query.status = status;
        }
        if (priority) {
            query.priority = priority;
        }
        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const tasks = await Task.find(query)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalTasks = await Task.countDocuments(query);

        // Fetch statistics for dashboards
        let stats = {};
        if (req.user.role === "admin") {
            // System-wide stats
            const total = await Task.countDocuments();
            const pending = await Task.countDocuments({ status: "pending" });
            const inProgress = await Task.countDocuments({ status: "in-progress" });
            const completed = await Task.countDocuments({ status: "completed" });
            const totalUsers = await User.countDocuments();
            stats = { total, pending, inProgress, completed, totalUsers };
        } else {
            // User-specific stats
            const userQuery = { assignedTo: req.user._id };
            const total = await Task.countDocuments(userQuery);
            const pending = await Task.countDocuments({ ...userQuery, status: "pending" });
            const inProgress = await Task.countDocuments({ ...userQuery, status: "in-progress" });
            const completed = await Task.countDocuments({ ...userQuery, status: "completed" });
            stats = { total, pending, inProgress, completed };
        }

        return res.status(200).json({
            tasks,
            stats,
            pagination: {
                totalTasks,
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalTasks / parseInt(limit)),
                limit: parseInt(limit),
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role");

        if (!task) {
            return res.status(404).json({ error: "Task not found" });
        }

        if (!canManageTask(task, req.user)) {
            return res.status(403).json({ error: "Access Denied. You do not own this task." });
        }

        return res.status(200).json({ task });
    } catch (error) {
        next(error);
    }
};

export const updateTask = async (req, res, next) => {
    const { title, description, status, priority, assignedTo, dueDate } = req.body;
    try {
        let task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ error: "Task not found" });
        }

        if (!canManageTask(task, req.user)) {
            return res.status(403).json({ error: "Access Denied. You cannot edit this task." });
        }

        // Apply changes
        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (status !== undefined) task.status = status;
        if (priority !== undefined) task.priority = priority;
        if (dueDate !== undefined) task.dueDate = dueDate;

        // Admins can reassign tasks
        if (req.user.role === "admin" && assignedTo !== undefined) {
            const assigneeExists = await User.findById(assignedTo);
            if (!assigneeExists) {
                return res.status(404).json({ error: "Assigned user not found" });
            }
            task.assignedTo = assignedTo;
        }

        await task.save();

        const updatedTask = await Task.findById(task._id)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role");

        return res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ error: "Task not found" });
        }

        if (!canManageTask(task, req.user)) {
            return res.status(403).json({ error: "Access Denied. You cannot delete this task." });
        }

        await Task.findByIdAndDelete(req.params.id);

        return res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
        next(error);
    }
};
