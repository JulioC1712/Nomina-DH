const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Empleado = require('./Empleado');
const PeriodoNomina = require('./PeriodoNomina');
const ReciboPago = require('./ReciboPago');
const AuditoriaLog = require('./AuditoriaLog');

// Definir relaciones
Usuario.hasMany(ReciboPago, { foreignKey: 'usuario_carga_id' });
ReciboPago.belongsTo(Usuario, { foreignKey: 'usuario_carga_id' });

Empleado.hasMany(ReciboPago, { foreignKey: 'empleado_id' });
ReciboPago.belongsTo(Empleado, { foreignKey: 'empleado_id' });

PeriodoNomina.hasMany(ReciboPago, { foreignKey: 'periodo_id' });
ReciboPago.belongsTo(PeriodoNomina, { foreignKey: 'periodo_id' });

Usuario.hasMany(AuditoriaLog, { foreignKey: 'usuario_id' });
AuditoriaLog.belongsTo(Usuario, { foreignKey: 'usuario_id' });

module.exports = {
  sequelize,
  Usuario,
  Empleado,
  PeriodoNomina,
  ReciboPago,
  AuditoriaLog
};