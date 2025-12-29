// Patrones regex temporales - implementación completa en Etapa 2
module.exports = {
  CEDULA: /\b\d{3}-\d{6}-\d{4}\b/,
  NOMBRE: /Nombre:\s*([A-Za-zÁÉÍÓÚáéíóúñÑ\s]+)/i,
  SUELDO_BASE: /Sueldo Base:\s*\$?([\d,]+\.?\d*)/,
  TOTAL_NETO: /Total Neto:\s*\$?([\d,]+\.?\d*)/
};