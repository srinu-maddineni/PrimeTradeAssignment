import { body } from "express-validator";
import { validateResult } from "./authValidator.js";

export const createTaskValidator = [
    body("title").trim().notEmpty().withMessage("Task title is required"),
    body("status")
        .optional()
        .isIn(["pending", "in-progress", "completed"])
        .withMessage("Invalid status value"),
    body("priority")
        .optional()
        .isIn(["low", "medium", "high"])
        .withMessage("Invalid priority value"),
    body("assignedTo")
        .optional()
        .isMongoId()
        .withMessage("Invalid assigned user ID"),
    body("dueDate")
        .optional()
        .isISO8601()
        .withMessage("Due date must be a valid ISO8601 date string"),
    validateResult,
];

export const updateTaskValidator = [
    body("title").optional().trim().notEmpty().withMessage("Task title cannot be empty"),
    body("status")
        .optional()
        .isIn(["pending", "in-progress", "completed"])
        .withMessage("Invalid status value"),
    body("priority")
        .optional()
        .isIn(["low", "medium", "high"])
        .withMessage("Invalid priority value"),
    body("assignedTo")
        .optional()
        .isMongoId()
        .withMessage("Invalid assigned user ID"),
    body("dueDate")
        .optional()
        .isISO8601()
        .withMessage("Due date must be a valid ISO8601 date string"),
    validateResult,
];
