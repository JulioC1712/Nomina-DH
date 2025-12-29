// Controlador temporal para auditoría
const getAuditLogs = async (req, res) => {
  try {
    res.json({
      message: 'Logs de auditoría - Pendiente implementación completa',
      data: []
    });
  } catch (error) {
    console.error('Error obteniendo logs:', error);
    res.status(500).json({ error: 'Error al obtener logs de auditoría' });
  }
};

module.exports = { getAuditLogs };