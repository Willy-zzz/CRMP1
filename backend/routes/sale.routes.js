const express = require("express")
const router = express.Router()
const { Sale, Client, User } = require("../models")
const { verifyToken, isAdmin } = require("../middleware/auth.middleware")
const { Op } = require("sequelize")

// All routes require authentication
router.use(verifyToken)

// Get all sales with filters and pagination
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, assignedTo, clientId } = req.query

    const offset = (page - 1) * limit

    // Build where clause
    const where = {}

    if (search) {
      where[Op.or] = [{ title: { [Op.like]: `%${search}%` } }, { description: { [Op.like]: `%${search}%` } }]
    }

    if (status) {
      where.status = status
    }

    if (assignedTo) {
      where.assignedTo = assignedTo
    }

    if (clientId) {
      where.clientId = clientId
    }

    // Non-admin users can only see their assigned sales
    if (req.user.role !== "admin") {
      where.assignedTo = req.user.id
    }

    const { count, rows } = await Sale.findAndCountAll({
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
          model: Client,
          as: "client",
          attributes: ["id", "name", "email", "company"],
        },
      ],
      order: [["createdAt", "DESC"]],
    })

    res.json({
      sales: rows,
      pagination: {
        total: count,
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    })
  } catch (error) {
    console.error("Get sales error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get single sale by ID
router.get("/:id", async (req, res) => {
  try {
    const sale = await Sale.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name", "email"],
        },
        {
          model: Client,
          as: "client",
        },
      ],
    })

    if (!sale) {
      return res.status(404).json({ error: "Sale not found" })
    }

    // Non-admin users can only see their assigned sales
    if (req.user.role !== "admin" && sale.assignedTo !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    res.json({ sale })
  } catch (error) {
    console.error("Get sale error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Create new sale
router.post("/", async (req, res) => {
  try {
    const saleData = {
      ...req.body,
      assignedTo: req.body.assignedTo || req.user.id,
    }

    const sale = await Sale.create(saleData)

    res.status(201).json({
      message: "Sale created successfully",
      sale,
    })
  } catch (error) {
    console.error("Create sale error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Update sale
router.put("/:id", async (req, res) => {
  try {
    const sale = await Sale.findByPk(req.params.id)

    if (!sale) {
      return res.status(404).json({ error: "Sale not found" })
    }

    // Non-admin users can only update their assigned sales
    if (req.user.role !== "admin" && sale.assignedTo !== req.user.id) {
      return res.status(403).json({ error: "Access denied" })
    }

    // If status is changed to 'ganada' or 'perdida', set closedDate
    if (req.body.status && ["ganada", "perdida"].includes(req.body.status)) {
      req.body.closedDate = new Date()
    }

    await sale.update(req.body)

    res.json({
      message: "Sale updated successfully",
      sale,
    })
  } catch (error) {
    console.error("Update sale error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Delete sale (admin only)
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const sale = await Sale.findByPk(req.params.id)

    if (!sale) {
      return res.status(404).json({ error: "Sale not found" })
    }

    await sale.destroy()

    res.json({ message: "Sale deleted successfully" })
  } catch (error) {
    console.error("Delete sale error:", error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
