// Controlador temporal para nómina
const getNominas = async (req, res) => {
  try {
    res.json({
      message: 'Lista de nóminas - Pendiente implementación completa',
      data: []
    });
  } catch (error) {
    console.error('Error obteniendo nóminas:', error);
    res.status(500).json({ error: 'Error al obtener nóminas' });
  }
};

module.exports = { getNominas };