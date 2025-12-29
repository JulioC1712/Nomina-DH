const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReciboPago = sequelize.define('ReciboPago', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  sueldo_base: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  asignaciones: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  deducciones: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  total_neto: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  ruta_archivo_fisico: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  hash_archivo: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true
  },
  fecha_carga: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'recibos_pago',
  timestamps: true
});

module.exports = ReciboPago;