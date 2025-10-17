const express = require("express")
const router = express.Router()
const { Task, User, Client, Sale } = require("../models")
const { verifyToken, isAdmin } = require("../middleware/auth.middleware")
const { Op } = require("sequelize")

// All routes require authentication
router.use(verifyToken)

// Get all tasks with filters and pagination
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, priority, assignedTo, clientId, saleId } = req.query

    const offset = (page - 1) * limit

    // Build where clause
    const where = {}

    if (search) {
      where[Op.or] = [{ title: { [Op.like]: `%${search}%` } }, { description: { [Op.like]: `%${search}%` } }]
    }

    if (status) {
      where.status = status
    }

    if (priority) {
      where.priority = priority
    }

    if (assignedTo) {
      where.assignedTo = assignedTo
    }

    if (clientId) {
      where.clientId = clientId
    }

    if (saleId) {
      where.saleId = saleId
    }

    // Non-admin users can only see their assigned tasks or tasks they created
    if (req.user.role !== "admin") {
      where[Op.or] = [{ assignedTo: req.user.id }, { createdBy: req.user.id }]
    }

    const { count, rows } = await Task.findAndCountAll({
      where,
      limit: Number.parseInt(limit),
      offset: Number.parseInt(offset),
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name", "email"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "name", "email"],
        },
        {
          model: Client,
          as: "client",
          attributes: ["id", "name", "email"],
        },
        {
          model: Sale,
          as: "sale",
          attributes: ["id", "title", "amount"],
        },
      ],
      order: [
        ["dueDate", "ASC"],
        ["priority", "DESC"],
      ],
    })

    res.json({
      tasks: rows,
      pagination: {
        total: count,
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    })
  } catch (error) {
    console.error("Get tasks error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get single task by ID
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name", "email"],
        },
        {
          model: User,
          as: "creator",
          attributes: ["id", "name", "email"],
        },
        {
          model: Client,
          as: "client",
        },
        {
          model: Sale,
          as: "sale",
        },
      ],
    })

    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Non-admin users can only see their assigned tasks or tasks they created
    if (req.user.role !== "admin" && task.assignedTo !== req.user.id && task.createdBy !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    res.json({ task })
  } catch (error) {
    console.error("Get task error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Create new task
router.post("/", async (req, res) => {
  try {
    const taskData = {
      ...req.body,
      createdBy: req.user.id,
      assignedTo: req.body.assignedTo || req.user.id,
    }

    const task = await Task.create(taskData)

    res.status(201).json({
      message: "Task created successfully",
      task,
    })
  } catch (error) {
    console.error("Create task error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Update task
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id)

    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Non-admin users can only update their assigned tasks or tasks they created
    if (req.user.role !== "admin" && task.assignedTo !== req.user.id && task.createdBy !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    // If status is changed to 'completada', set completedDate
    if (req.body.status === "completada" && task.status !== "completada") {
      req.body.completedDate = new Date()
    }

    await task.update(req.body)

    res.json({
      message: "Task updated successfully",
      task,
    })
  } catch (error) {
    console.error("Update task error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Delete task
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id)

    if (!task) {
      return res.status(404).json({ error: "Task not found" })
    }

    // Only admin or task creator can delete
    if (req.user.role !== "admin" && task.createdBy !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    await task.destroy()

    res.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error("Delete task error:", error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
