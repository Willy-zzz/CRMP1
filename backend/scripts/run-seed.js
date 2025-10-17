const { sequelize } = require("../models")
const seedDatabase = require("../seeders/seed")

const runSeed = async () => {
  try {
    // Connect to database
    await sequelize.authenticate()
    console.log("✅ Database connection established")

    // Sync database (this will drop and recreate tables)
    await sequelize.sync({ force: true })
    console.log("✅ Database synchronized")

    // Run seeders
    await seedDatabase()

    console.log("✅ All done!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error:", error)
    process.exit(1)
  }
}

runSeed()
