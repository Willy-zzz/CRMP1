const { Sequelize } = require("sequelize")
const config = require("../config/database")

const env = process.env.NODE_ENV || "development"
const dbConfig = config[env]

// Initialize Sequelize
const sequelize = new Sequelize(dbConfig.database, dbConfig.username, dbConfig.password, {
  host: dbConfig.host,
  port: dbConfig.port,
  dialect: dbConfig.dialect,
  logging: dbConfig.logging,
  pool: dbConfig.pool,
})

// Import models
const User = require("./user.model")(sequelize)
const Client = require("./client.model")(sequelize)
const Sale = require("./sale.model")(sequelize)
const Task = require("./task.model")(sequelize)

// Define associations
User.hasMany(Client, { foreignKey: "assignedTo", as: "clients" })
Client.belongsTo(User, { foreignKey: "assignedTo", as: "assignedUser" })

User.hasMany(Sale, { foreignKey: "assignedTo", as: "sales" })
Sale.belongsTo(User, { foreignKey: "assignedTo", as: "assignedUser" })

Client.hasMany(Sale, { foreignKey: "clientId", as: "sales" })
Sale.belongsTo(Client, { foreignKey: "clientId", as: "client" })

User.hasMany(Task, { foreignKey: "assignedTo", as: "assignedTasks" })
Task.belongsTo(User, { foreignKey: "assignedTo", as: "assignedUser" })

User.hasMany(Task, { foreignKey: "createdBy", as: "createdTasks" })
Task.belongsTo(User, { foreignKey: "createdBy", as: "creator" })

Client.hasMany(Task, { foreignKey: "clientId", as: "tasks" })
Task.belongsTo(Client, { foreignKey: "clientId", as: "client" })

Sale.hasMany(Task, { foreignKey: "saleId", as: "tasks" })
Task.belongsTo(Sale, { foreignKey: "saleId", as: "sale" })

module.exports = {
  sequelize,
  User,
  Client,
  Sale,
  Task,
}
