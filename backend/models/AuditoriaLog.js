const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AuditoriaLog = sequelize.define('AuditoriaLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  accion: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      isIn: [['LOGIN', 'LOGOUT', 'UPLOAD', 'DELETE', 'UPDATE', 'VIEW', 'EXPORT']]
    }
  },
  tabla_afectada: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  registro_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  ip_address: {
    type: DataTypes.STRING(45), // Soporta IPv6
    allowNull: true
  },
  detalles: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'auditoria_logs',
  timestamps: true,
  updatedAt: false
});

module.exports = AuditoriaLog;