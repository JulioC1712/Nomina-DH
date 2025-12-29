const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Ruta temporal
router.get('/', authenticateToken, (req, res) => {
  res.json({ 
    message: 'Endpoint de auditoría funcionando - Pendiente implementación completa',
    status: 'OK'
  });
});

module.exports = router;