const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const Task = sequelize.define(
    "Task",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
          len: [3, 200],
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM("pendiente", "en_progreso", "completada", "cancelada"),
        defaultValue: "pendiente",
        allowNull: false,
      },
      priority: {
        type: DataTypes.ENUM("baja", "media", "alta", "urgente"),
        defaultValue: "media",
        allowNull: false,
      },
      dueDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      completedDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      assignedTo: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
      },
      createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      clientId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "clients",
          key: "id",
        },
      },
      saleId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "sales",
          key: "id",
        },
      },
      reminderDate: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "Fecha para recordatorio de la tarea",
      },
    },
    {
      tableName: "tasks",
      timestamps: true,
      indexes: [
        { fields: ["status"] },
        { fields: ["priority"] },
        { fields: ["assignedTo"] },
        { fields: ["createdBy"] },
        { fields: ["dueDate"] },
      ],
    },
  )

  return Task
}
