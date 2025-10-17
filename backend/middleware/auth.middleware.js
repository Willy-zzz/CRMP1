const jwt = require("jsonwebtoken")
const { User } = require("../models")

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]

    if (!token) {
      return res.status(401).json({ error: "No token provided" })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")

    const user = await User.findByPk(decoded.id)

    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Invalid token or user inactive" })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" })
  }
}

// Check if user has required role
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Access denied. Insufficient permissions.",
      })
    }

    next()
  }
}

// Check if user is admin
const isAdmin = checkRole("admin")

// Check if user is admin or vendedor
const isAdminOrVendedor = checkRole("admin", "vendedor")

module.exports = {
  verifyToken,
  checkRole,
  isAdmin,
  isAdminOrVendedor,
}
