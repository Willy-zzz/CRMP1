const express = require("express")
const router = express.Router()
const { Client, User, Sale } = require("../models")
const { verifyToken, isAdmin } = require("../middleware/auth.middleware")
const { Op } = require("sequelize")

// All routes require authentication
router.use(verifyToken)

// Get all clients with filters and pagination
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, assignedTo } = req.query

    const offset = (page - 1) * limit

    // Build where clause
    const where = {}

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { company: { [Op.like]: `%${search}%` } },
      ]
    }

    if (status) {
      where.status = status
    }

    if (assignedTo) {
      where.assignedTo = assignedTo
    }

    // Non-admin users can only see their assigned clients
    if (req.user.role !== "admin") {
      where.assignedTo = req.user.id
    }

    const { count, rows } = await Client.findAndCountAll({
      where,
      limit: Number.parseInt(limit),
      offset: Number.parseInt(offset),
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name", "email"],
        },
      ],
      order: [["createdAt", "DESC"]],
    })

    res.json({
      clients: rows,
      pagination: {
        total: count,
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    })
  } catch (error) {
    console.error("Get clients error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get single client by ID
router.get("/:id", async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name", "email"],
        },
        {
          model: Sale,
          as: "sales",
        },
      ],
    })

    if (!client) {
      return res.status(404).json({ error: "Client not found" })
    }

    // Non-admin users can only see their assigned clients
    if (req.user.role !== "admin" && client.assignedTo !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    res.json({ client })
  } catch (error) {
    console.error("Get client error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Create new client
router.post("/", async (req, res) => {
  try {
    const clientData = {
      ...req.body,
      assignedTo: req.body.assignedTo || req.user.id,
    }

    const client = await Client.create(clientData)

    res.status(201).json({
      message: "Client created successfully",
      client,
    })
  } catch (error) {
    console.error("Create client error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Update client
router.put("/:id", async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id)

    if (!client) {
      return res.status(404).json({ error: "Client not found" })
    }

    // Non-admin users can only update their assigned clients
    if (req.user.role !== "admin" && client.assignedTo !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    await client.update(req.body)

    res.json({
      message: "Client updated successfully",
      client,
    })
  } catch (error) {
    console.error("Update client error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Delete client (admin only)
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id)

    if (!client) {
      return res.status(404).json({ error: "Client not found" })
    }

    await client.destroy()

    res.json({ message: "Client deleted successfully" })
  } catch (error) {
    console.error("Delete client error:", error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
