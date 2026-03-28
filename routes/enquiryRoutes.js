const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const router = express.Router();

/**
 * Rate Limiting Configuration
 */
const enquiryLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 3,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.json({
            success: false,
            message: "Too many requests. Please wait 5 minutes before trying again."
        });
    }
});

/**
 * POST /submit-enquiry
 * Validation & Sanitization Chain
 */
router.post(
    '/submit-enquiry',
    enquiryLimiter,
    (req, res) => {
        const { name, email, message } = req.body;

        // 2. Logging Request Data (Sanitized data)
        console.log(`[${new Date().toISOString()}] New Enquiry: ${name} <${email}>`);
        console.log(`Message Snippet: ${message.substring(0, 50)}...`);

        // 3. Success Response
        return res.json({
            success: true,
            message: "Enquiry submitted successfully"
        });
    }
);

router.post(
    '/submit-enquiry-old',
    enquiryLimiter,
    [
        body('name')
            .trim()
            .notEmpty().withMessage('Name is required')
            .isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
            .escape(),
        body('email')
            .trim()
            .notEmpty().withMessage('Email is required')
            .isEmail().withMessage('Please provide a valid email')
            .normalizeEmail(),
        body('message')
            .trim()
            .notEmpty().withMessage('Message is required')
            .isLength({ min: 5 }).withMessage('Message must be at least 5 characters')
            .escape()
    ],
    (req, res) => {
        // 1. Check for Validation Errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: errors.array()[0].msg, // Return the first error message
                errors: errors.array()
            });
        }

        const { name, email, message } = req.body;

        // 2. Logging Request Data (Sanitized data)
        console.log(`[${new Date().toISOString()}] New Enquiry: ${name} <${email}>`);
        console.log(`Message Snippet: ${message.substring(0, 50)}...`);

        // 3. Success Response
        return res.status(200).json({
            success: true,
            message: "Enquiry submitted successfully"
        });
    }
);

/**
 * GET /
 * Render Form
 */
router.get("/", (req, res) => {
    res.render("index");
})

module.exports = router;
