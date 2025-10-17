const { DataTypes } = require("sequelize")

module.exports = (sequelize) => {
  const Sale = sequelize.define(
    "Sale",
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
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      status: {
        type: DataTypes.ENUM("prospecto", "contactado", "propuesta", "negociacion", "ganada", "perdida"),
        defaultValue: "prospecto",
        allowNull: false,
      },
      probability: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
          max: 100,
        },
        comment: "Probabilidad de cierre (0-100%)",
      },
      expectedCloseDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      closedDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      clientId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "clients",
          key: "id",
        },
      },
      assignedTo: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      tableName: "sales",
      timestamps: true,
      indexes: [
        { fields: ["status"] },
        { fields: ["clientId"] },
        { fields: ["assignedTo"] },
        { fields: ["expectedCloseDate"] },
      ],
    },
  )

  return Sale
}
