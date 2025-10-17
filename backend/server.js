const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const morgan = require("morgan")
require("dotenv").config()

const { sequelize } = require("./models")
const authRoutes = require("./routes/auth.routes")
const clientRoutes = require("./routes/client.routes")
const saleRoutes = require("./routes/sale.routes")
const taskRoutes = require("./routes/task.routes")
const dashboardRoutes = require("./routes/dashboard.routes")
const userRoutes = require("./routes/user.routes")

const app = express()
const PORT = process.env.PORT || 5000

// Middlewares
app.use(helmet())
app.use(cors())
app.use(morgan("dev"))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/clients", clientRoutes)
app.use("/api/sales", saleRoutes)
app.use("/api/tasks", taskRoutes)
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/users", userRoutes)

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "CRM API is running" })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({
    error: {
      message: err.message || "Internal Server Error",
      status: err.status || 500,
    },
  })
})

// Database connection and server start
const startServer = async () => {
  try {
    await sequelize.authenticate()
    console.log("✅ Database connection established successfully.")

    // Sync database (use { force: true } only in development to reset DB)
    await sequelize.sync({ alter: true })
    console.log("✅ Database synchronized.")

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`)
    })
  } catch (error) {
    console.error("❌ Unable to connect to the database:", error)
    process.exit(1)
  }
}

startServer()

module.exports = app
