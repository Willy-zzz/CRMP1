const express = require("express")
const router = express.Router()
const { Client, Sale, Task, User } = require("../models")
const { verifyToken } = require("../middleware/auth.middleware")
const { Op } = require("sequelize")
const sequelize = require("sequelize")

// All routes require authentication
router.use(verifyToken)

// Get dashboard statistics
router.get("/stats", async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin"
    const userId = req.user.id

    // Build where clause based on user role
    const userFilter = isAdmin ? {} : { assignedTo: userId }

    // Total clients
    const totalClients = await Client.count({ where: userFilter })

    // Active clients
    const activeClients = await Client.count({
      where: { ...userFilter, status: "activo" },
    })

    // Total sales
    const totalSales = await Sale.count({ where: userFilter })

    // Sales by status
    const salesByStatus = await Sale.findAll({
      where: userFilter,
      attributes: [
        "status",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        [sequelize.fn("SUM", sequelize.col("amount")), "total"],
      ],
      group: ["status"],
    })

    // Total revenue (won sales)
    const totalRevenue =
      (await Sale.sum("amount", {
        where: { ...userFilter, status: "ganada" },
      })) || 0

    // Pipeline value (all active opportunities)
    const pipelineValue =
      (await Sale.sum("amount", {
        where: {
          ...userFilter,
          status: { [Op.notIn]: ["ganada", "perdida"] },
        },
      })) || 0

    // Tasks statistics
    const totalTasks = await Task.count({
      where: isAdmin
        ? {}
        : {
            [Op.or]: [{ assignedTo: userId }, { createdBy: userId }],
          },
    })

    const pendingTasks = await Task.count({
      where: {
        ...(isAdmin
          ? {}
          : {
              [Op.or]: [{ assignedTo: userId }, { createdBy: userId }],
            }),
        status: "pendiente",
      },
    })

    const overdueTasks = await Task.count({
      where: {
        ...(isAdmin
          ? {}
          : {
              [Op.or]: [{ assignedTo: userId }, { createdBy: userId }],
            }),
        status: { [Op.notIn]: ["completada", "cancelada"] },
        dueDate: { [Op.lt]: new Date() },
      },
    })

    res.json({
      clients: {
        total: totalClients,
        active: activeClients,
      },
      sales: {
        total: totalSales,
        byStatus: salesByStatus,
        totalRevenue: Number.parseFloat(totalRevenue),
        pipelineValue: Number.parseFloat(pipelineValue),
      },
      tasks: {
        total: totalTasks,
        pending: pendingTasks,
        overdue: overdueTasks,
      },
    })
  } catch (error) {
    console.error("Get dashboard stats error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get recent activities
router.get("/activities", async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin"
    const userId = req.user.id
    const limit = Number.parseInt(req.query.limit) || 10

    const userFilter = isAdmin ? {} : { assignedTo: userId }

    // Recent clients
    const recentClients = await Client.findAll({
      where: userFilter,
      limit: 5,
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name"],
        },
      ],
    })

    // Recent sales
    const recentSales = await Sale.findAll({
      where: userFilter,
      limit: 5,
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: Client,
          as: "client",
          attributes: ["id", "name"],
        },
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name"],
        },
      ],
    })

    // Upcoming tasks
    const upcomingTasks = await Task.findAll({
      where: {
        ...(isAdmin
          ? {}
          : {
              [Op.or]: [{ assignedTo: userId }, { createdBy: userId }],
            }),
        status: { [Op.notIn]: ["completada", "cancelada"] },
        dueDate: { [Op.gte]: new Date() },
      },
      limit: 5,
      order: [["dueDate", "ASC"]],
      include: [
        {
          model: User,
          as: "assignedUser",
          attributes: ["id", "name"],
        },
        {
          model: Client,
          as: "client",
          attributes: ["id", "name"],
        },
      ],
    })

    res.json({
      recentClients,
      recentSales,
      upcomingTasks,
    })
  } catch (error) {
    console.error("Get activities error:", error)
    res.status(500).json({ error: error.message })
  }
})

// Get sales chart data (monthly)
router.get("/sales-chart", async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin"
    const userId = req.user.id
    const months = Number.parseInt(req.query.months) || 6

    const userFilter = isAdmin ? {} : { assignedTo: userId }

    // Get sales grouped by month
    const salesData = await Sale.findAll({
      where: {
        ...userFilter,
        createdAt: {
          [Op.gte]: new Date(new Date().setMonth(new Date().getMonth() - months)),
        },
      },
      attributes: [
        [sequelize.fn("DATE_FORMAT", sequelize.col("createdAt"), "%Y-%m"), "month"],
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        [sequelize.fn("SUM", sequelize.col("amount")), "total"],
      ],
      group: [sequelize.fn("DATE_FORMAT", sequelize.col("createdAt"), "%Y-%m")],
      order: [[sequelize.fn("DATE_FORMAT", sequelize.col("createdAt"), "%Y-%m"), "ASC"]],
    })

    res.json({ salesData })
  } catch (error) {
    console.error("Get sales chart error:", error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
