const express = require("express")
const router = express.Router()
const { User } = require("../models")
const { verifyToken, isAdmin } = require("../middleware/auth.middleware")

// All routes require authentication
router.use(verifyToken)

// Get all users (admin only)
router.get("/", isAdmin, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      order: [["name", "ASC"]],
    })

    res.json({ users })
  } catch (error) {
    console.error("Get users error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get single user by ID (admin only)
router.get("/:id", isAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ["password"] },
    })

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({ user })
  } catch (error) {
    console.error("Get user error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Update user (admin only)
router.put("/:id", isAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    const { password, ...updateData } = req.body

    // If password is provided, it will be hashed by the model hook
    if (password) {
      updateData.password = password
    }

    await user.update(updateData)

    res.json({
      message: "User updated successfully",
      user,
    })
  } catch (error) {
    console.error("Update user error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Toggle user active status (admin only)
router.patch("/:id/toggle-active", isAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    await user.update({ isActive: !user.isActive })

    res.json({
      message: `User ${user.isActive ? "activated" : "deactivated"} successfully`,
      user,
    })
  } catch (error) {
    console.error("Toggle user active error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Delete user (admin only)
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Prevent deleting yourself
    if (user.id === req.user.id) {
      return res.status(400).json({ error: "Cannot delete your own account" })
    }

    await user.destroy()

    res.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error("Delete user error:", error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
