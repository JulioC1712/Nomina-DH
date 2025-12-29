// Controlador temporal para upload
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se proporcionó archivo' });
    }

    res.json({
      message: 'Archivo recibido correctamente',
      filename: req.file.filename,
      size: req.file.size
    });
  } catch (error) {
    console.error('Error en upload:', error);
    res.status(500).json({ error: 'Error al subir archivo' });
  }
};

module.exports = { uploadFile };