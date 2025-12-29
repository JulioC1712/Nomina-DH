const express = require('express');
const jwt = require('jsonwebtoken');
const { Usuario, AuditoriaLog } = require('../models');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login - Autenticación de usuario
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 Intento de login recibido');
    console.log('   Body recibido:', req.body);
    
    const { username, password } = req.body;

    // Validar que se enviaron credenciales
    if (!username || !password) {
      console.log('❌ Credenciales incompletas');
      return res.status(400).json({ 
        error: 'Credenciales requeridas',
        message: 'Usuario y contraseña son obligatorios' 
      });
    }

    console.log('🔍 Buscando usuario:', username);
    
    // Buscar usuario en la base de datos
    const usuario = await Usuario.findOne({ 
      where: { 
        username: username.trim(),
        activo: true 
      } 
    });

    if (!usuario) {
      console.log('❌ Usuario no encontrado o inactivo:', username);
      
      // Log de intento fallido
      await AuditoriaLog.create({
        accion: 'LOGIN',
        detalles: `Intento fallido - Usuario no encontrado: ${username}`,
        ip_address: req.ip || req.connection.remoteAddress
      });

      return res.status(401).json({ 
        error: 'Credenciales inválidas',
        message: 'Usuario o contraseña incorrectos' 
      });
    }

    console.log('✅ Usuario encontrado:', usuario.username);
    console.log('🔐 Verificando contraseña...');

    // Verificar contraseña
    const passwordValido = await usuario.validarPassword(password);
    
    if (!passwordValido) {
      console.log('❌ Contraseña incorrecta para usuario:', username);
      
      await AuditoriaLog.create({
        accion: 'LOGIN',
        detalles: `Intento fallido - Contraseña incorrecta para usuario: ${username}`,
        ip_address: req.ip || req.connection.remoteAddress
      });

      return res.status(401).json({ 
        error: 'Credenciales inválidas',
        message: 'Usuario o contraseña incorrectos' 
      });
    }

    console.log('✅ Contraseña válida');

    // Actualizar último login
    await usuario.update({ 
      last_login: new Date() 
    });

    // Generar token JWT
    const tokenPayload = {
      id: usuario.id,
      username: usuario.username,
      email: usuario.email
    };

    console.log('🎫 Generando token JWT...');
    
    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // Log de login exitoso
    await AuditoriaLog.create({
      usuario_id: usuario.id,
      accion: 'LOGIN',
      detalles: 'Login exitoso',
      ip_address: req.ip || req.connection.remoteAddress
    });

    console.log('✅ Login exitoso para:', username);
    console.log('   User ID:', usuario.id);
    console.log('   Token generado correctamente');

    // Respuesta exitosa
    res.json({
      success: true,
      message: 'Login exitoso',
      token: token,
      user: {
        id: usuario.id,
        username: usuario.username,
        email: usuario.email,
        last_login: usuario.last_login
      },
      token_expires_in: process.env.JWT_EXPIRES_IN
    });

  } catch (error) {
    console.error('💥 Error en proceso de login:', error);
    
    res.status(500).json({ 
      success: false,
      error: 'Error interno del servidor',
      message: 'Ocurrió un error durante la autenticación'
    });
  }
});

// GET /api/auth/verify - Verificar token
router.get('/verify', authenticateToken, (req, res) => {
  try {
    console.log('🔍 Verificando token para usuario:', req.user.username);
    
    res.json({
      valid: true,
      user: {
        id: req.user.id,
        username: req.user.username,
        email: req.user.email,
        last_login: req.user.last_login
      }
    });
  } catch (error) {
    console.error('Error verificando token:', error);
    res.status(500).json({ 
      error: 'Error al verificar token' 
    });
  }
});

// POST /api/auth/logout - Cerrar sesión
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    console.log('🚪 Logout solicitado por:', req.user.username);
    
    // Log de logout
    await AuditoriaLog.create({
      usuario_id: req.user.id,
      accion: 'LOGOUT',
      detalles: 'Logout exitoso',
      ip_address: req.ip || req.connection.remoteAddress
    });

    console.log('✅ Logout exitoso para:', req.user.username);

    res.json({ 
      success: true,
      message: 'Logout exitoso' 
    });
  } catch (error) {
    console.error('Error en logout:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error interno del servidor' 
    });
  }
});

// GET /api/auth/profile - Obtener perfil de usuario
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] }
    });

    res.json({
      success: true,
      user: {
        id: usuario.id,
        username: usuario.username,
        email: usuario.email,
        activo: usuario.activo,
        created_at: usuario.createdAt,
        last_login: usuario.last_login
      }
    });
  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener perfil' 
    });
  }
});

module.exports = router;