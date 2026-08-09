const jwt = require("jsonwebtoken");

// ========================================
// PROTECT ROUTE
// ========================================

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check Authorization header
    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    // Get token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // ========================================
    // ATTACH USER TO REQUEST
    // ========================================

    // Make sure user information is available
    // to all protected routes.
    req.user = {
      ...decoded,

      // Normalize ID
      id:
        decoded.id ||
        decoded._id ||
        decoded.userId,
    };

    // Make sure ID exists
    if (!req.user.id) {
      return res.status(401).json({
        message: "Invalid token: User ID not found",
      });
    }

    next();
  } catch (error) {
    console.error(
      "❌ Authentication error:",
      error.message
    );

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// ========================================
// AGENT ONLY
// ========================================

const agentOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  if (
    req.user.role !== "agent" &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      message:
        "Access denied. Agent or admin only.",
    });
  }

  next();
};

// ========================================
// EXPORT
// ========================================

module.exports = {
  protect,
  agentOnly,
};