const { User, Client, Sale, Task } = require("../models")
const bcrypt = require("bcryptjs")

const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...")

    // Create users
    const adminPassword = await bcrypt.hash("admin123", 10)
    const vendedorPassword = await bcrypt.hash("vendedor123", 10)
    const soportePassword = await bcrypt.hash("soporte123", 10)

    const admin = await User.create({
      name: "Admin Usuario",
      email: "admin@crm.com",
      password: adminPassword,
      role: "admin",
      phone: "+1234567890",
      isActive: true,
    })

    const vendedor1 = await User.create({
      name: "Carlos Vendedor",
      email: "carlos@crm.com",
      password: vendedorPassword,
      role: "vendedor",
      phone: "+1234567891",
      isActive: true,
    })

    const vendedor2 = await User.create({
      name: "María Vendedora",
      email: "maria@crm.com",
      password: vendedorPassword,
      role: "vendedor",
      phone: "+1234567892",
      isActive: true,
    })

    const soporte = await User.create({
      name: "Juan Soporte",
      email: "juan@crm.com",
      password: soportePassword,
      role: "soporte",
      phone: "+1234567893",
      isActive: true,
    })

    console.log("✅ Users created")

    // Create clients
    const clients = await Client.bulkCreate([
      {
        name: "Empresa Tech Solutions",
        email: "contacto@techsolutions.com",
        phone: "+1234567894",
        company: "Tech Solutions Inc.",
        address: "123 Tech Street",
        city: "San Francisco",
        country: "USA",
        status: "activo",
        source: "web",
        notes: "Cliente importante con múltiples proyectos",
        assignedTo: vendedor1.id,
      },
      {
        name: "Global Marketing Agency",
        email: "info@globalmarketing.com",
        phone: "+1234567895",
        company: "Global Marketing",
        address: "456 Marketing Ave",
        city: "New York",
        country: "USA",
        status: "activo",
        source: "referido",
        notes: "Interesados en servicios de consultoría",
        assignedTo: vendedor2.id,
      },
      {
        name: "Startup Innovadora",
        email: "hello@startup.com",
        phone: "+1234567896",
        company: "Startup Inc.",
        address: "789 Innovation Blvd",
        city: "Austin",
        country: "USA",
        status: "potencial",
        source: "evento",
        notes: "Conocidos en conferencia tech",
        assignedTo: vendedor1.id,
      },
      {
        name: "Retail Corporation",
        email: "contact@retail.com",
        phone: "+1234567897",
        company: "Retail Corp",
        address: "321 Retail Road",
        city: "Chicago",
        country: "USA",
        status: "activo",
        source: "web",
        assignedTo: vendedor2.id,
      },
      {
        name: "Financial Services Group",
        email: "info@financial.com",
        phone: "+1234567898",
        company: "Financial Group",
        address: "654 Finance St",
        city: "Boston",
        country: "USA",
        status: "potencial",
        source: "referido",
        assignedTo: vendedor1.id,
      },
    ])

    console.log("✅ Clients created")

    // Create sales
    const sales = await Sale.bulkCreate([
      {
        title: "Implementación de CRM",
        description: "Proyecto completo de implementación de sistema CRM",
        amount: 50000,
        status: "negociacion",
        probability: 75,
        expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        clientId: clients[0].id,
        assignedTo: vendedor1.id,
        notes: "En fase final de negociación",
      },
      {
        title: "Consultoría de Marketing Digital",
        description: "Servicios de consultoría para estrategia digital",
        amount: 25000,
        status: "propuesta",
        probability: 60,
        expectedCloseDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        clientId: clients[1].id,
        assignedTo: vendedor2.id,
        notes: "Propuesta enviada, esperando respuesta",
      },
      {
        title: "Desarrollo de App Móvil",
        description: "Aplicación móvil para iOS y Android",
        amount: 80000,
        status: "prospecto",
        probability: 30,
        expectedCloseDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        clientId: clients[2].id,
        assignedTo: vendedor1.id,
        notes: "Primera reunión programada",
      },
      {
        title: "Sistema de Inventario",
        description: "Software de gestión de inventario",
        amount: 35000,
        status: "ganada",
        probability: 100,
        expectedCloseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        closedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        clientId: clients[3].id,
        assignedTo: vendedor2.id,
        notes: "Proyecto cerrado exitosamente",
      },
      {
        title: "Auditoría de Seguridad",
        description: "Auditoría completa de seguridad informática",
        amount: 15000,
        status: "contactado",
        probability: 40,
        expectedCloseDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        clientId: clients[4].id,
        assignedTo: vendedor1.id,
        notes: "Cliente interesado, programar demo",
      },
    ])

    console.log("✅ Sales created")

    // Create tasks
    await Task.bulkCreate([
      {
        title: "Llamar a Tech Solutions",
        description: "Seguimiento sobre propuesta de CRM",
        status: "pendiente",
        priority: "alta",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        assignedTo: vendedor1.id,
        createdBy: admin.id,
        clientId: clients[0].id,
        saleId: sales[0].id,
        reminderDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Preparar presentación para Global Marketing",
        description: "Crear presentación de servicios de marketing",
        status: "en_progreso",
        priority: "media",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        assignedTo: vendedor2.id,
        createdBy: vendedor2.id,
        clientId: clients[1].id,
        saleId: sales[1].id,
      },
      {
        title: "Reunión con Startup Innovadora",
        description: "Primera reunión de descubrimiento",
        status: "pendiente",
        priority: "alta",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        assignedTo: vendedor1.id,
        createdBy: vendedor1.id,
        clientId: clients[2].id,
        saleId: sales[2].id,
        reminderDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Enviar contrato a Retail Corporation",
        description: "Preparar y enviar contrato final",
        status: "completada",
        priority: "urgente",
        dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        completedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        assignedTo: vendedor2.id,
        createdBy: admin.id,
        clientId: clients[3].id,
        saleId: sales[3].id,
      },
      {
        title: "Investigar necesidades de Financial Services",
        description: "Investigación previa a la reunión",
        status: "pendiente",
        priority: "media",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        assignedTo: vendedor1.id,
        createdBy: vendedor1.id,
        clientId: clients[4].id,
        saleId: sales[4].id,
      },
      {
        title: "Actualizar base de datos de clientes",
        description: "Revisar y actualizar información de contactos",
        status: "pendiente",
        priority: "baja",
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        assignedTo: soporte.id,
        createdBy: admin.id,
      },
    ])

    console.log("✅ Tasks created")
    console.log("\n🎉 Database seeding completed successfully!")
    console.log("\n📝 Test credentials:")
    console.log("Admin: admin@crm.com / admin123")
    console.log("Vendedor 1: carlos@crm.com / vendedor123")
    console.log("Vendedor 2: maria@crm.com / vendedor123")
    console.log("Soporte: juan@crm.com / soporte123\n")
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    throw error
  }
}

module.exports = seedDatabase
