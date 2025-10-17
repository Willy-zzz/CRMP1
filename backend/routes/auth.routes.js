const express = require("express")
const router = express.Router()
const jwt = require("jsonwebtoken")
const { User } = require("../models")
const { verifyToken } = require("../middleware/auth.middleware")

// Register new user (only admin can create users)
router.post("/register", verifyToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admins can create users" })
    }

    const { name, email, password, role, phone } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" })
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      role: role || "vendedor",
      phone,
    })

    res.status(201).json({
      message: "User created successfully",
      user,
    })
  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user by email
    const user = await User.findOne({ where: { email } })

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ error: "User account is inactive" })
    }

    // Validate password
    const isValidPassword = await user.validatePassword(password)

    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "24h" },
    )

    res.json({
      message: "Login successful",
      token,
      user,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get current user profile
router.get("/me", verifyToken, async (req, res) => {
  try {
    res.json({ user: req.user })
  } catch (error) {
    console.error("Get profile error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Update current user profile
router.put("/me", verifyToken, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body

    await req.user.update({
      name: name || req.user.name,
      phone: phone || req.user.phone,
      avatar: avatar || req.user.avatar,
    })

    res.json({
      message: "Profile updated successfully",
      user: req.user,
    })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Change password
router.put("/change-password", verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    // Validate current password
    const isValid = await req.user.validatePassword(currentPassword)

    if (!isValid) {
      return res.status(401).json({ error: "Current password is incorrect" })
    }

    // Update password
    await req.user.update({ password: newPassword })

    res.json({ message: "Password changed successfully" })
  } catch (error) {
    console.error("Change password error:", error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
