const jwt = require("jsonwebtoken");

/**
 * AUTH MIDDLEWARE
 * Protect routes by verifying JWT token
 */
const authMiddleware = (req, res, next) => {
    try {
        // 1. Get authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "Access denied. No token provided."
            });
        }

        // 2. Extract token (Bearer <token>)
        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Invalid token format. Expected Bearer token."
            });
        }

        // 3. Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Attach user data to request
        req.user = decoded;

        // 5. Continue to next middleware / controller
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Unauthorized. Invalid or expired token.",
            error: error.message
        });
    }
};

module.exports = authMiddleware;