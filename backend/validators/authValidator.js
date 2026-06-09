import { body, validationResult } from "express-validator";

export const validateResult = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const firstError = errors.array()[0].msg;
        return res.status(400).json({ error: firstError });
    }
    next();
};

export const registerValidator = [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),
    validateResult,
];

export const loginValidator = [
    body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
    validateResult,
];

export const resetPasswordValidator = [
    body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
    body("otp").trim().isLength({ min: 4, max: 4 }).withMessage("OTP must be 4 digits"),
    body("newPassword")
        .isLength({ min: 6 })
        .withMessage("New password must be at least 6 characters long"),
    validateResult,
];
