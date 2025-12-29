const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

console.log('🔄 Iniciando carga de módulos...');

// Import routes (con manejo de errores detallado)
let authRoutes, uploadRoutes, nominaRoutes, auditRoutes;

try {
  console.log('📁 Intentando cargar auth routes...');
  authRoutes = require('./routes/auth');
  console.log('✅ authRoutes cargado CORRECTAMENTE');
} catch (error) {
  console.error('❌ ERROR cargando authRoutes:', error.message);
  console.error('   Stack:', error.stack);
  authRoutes = null;
}

try {
  console.log('📁 Intentando cargar upload routes...');
  uploadRoutes = require('./routes/upload');
  console.log('✅ uploadRoutes cargado CORRECTAMENTE');
} catch (error) {
  console.error('❌ ERROR cargando uploadRoutes:', error.message);
  console.error('   Stack:', error.stack);
  uploadRoutes = null;
}

try {
  console.log('📁 Intentando cargar nomina routes...');
  nominaRoutes = require('./routes/nomina');
  console.log('✅ nominaRoutes cargado CORRECTAMENTE');
} catch (error) {
  console.error('❌ ERROR cargando nominaRoutes:', error.message);
  console.error('   Stack:', error.stack);
  nominaRoutes = null;
}

try {
  console.log('📁 Intentando cargar audit routes...');
  auditRoutes = require('./routes/audit');
  console.log('✅ auditRoutes cargado CORRECTAMENTE');
} catch (error) {
  console.error('❌ ERROR cargando auditRoutes:', error.message);
  console.error('   Stack:', error.stack);
  auditRoutes = null;
}

console.log('📊 RESUMEN FINAL de rutas cargadas:');
console.log('   ✅ Auth:', !!authRoutes);
console.log('   ✅ Upload:', !!uploadRoutes);
console.log('   ✅ Nómina:', !!nominaRoutes);
console.log('   ✅ Audit:', !!auditRoutes);

// Import database connection
const { sequelize } = require('./models');

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Endpoint temporal para debug de usuarios
app.get('/api/debug/users', async (req, res) => {
  try {
    const { Usuario } = require('./models');
    const users = await Usuario.findAll({
      attributes: ['id', 'username', 'email', 'activo', 'last_login']
    });
    
    console.log('👥 Usuarios en la base de datos:', users);
    
    res.json({
      total: users.length,
      users: users
    });
  } catch (error) {
    console.error('❌ Error obteniendo usuarios:', error);
    res.status(500).json({ 
      error: 'Error al obtener usuarios',
      message: error.message 
    });
  }
});

// Endpoint para verificar base de datos (solo desarrollo)
app.get('/api/debug/db', async (req, res) => {
  try {
    const { sequelize, Usuario, Empleado, PeriodoNomina, ReciboPago, AuditoriaLog } = require('./models');
    
    // Verificar conexión
    await sequelize.authenticate();
    
    // Contar registros en cada tabla
    const userCount = await Usuario.count();
    const employeeCount = await Empleado.count();
    const periodCount = await PeriodoNomina.count();
    const payrollCount = await ReciboPago.count();
    const auditCount = await AuditoriaLog.count();
    
    res.json({
      database: 'Conectado correctamente',
      tables: {
        usuarios: userCount,
        empleados: employeeCount,
        periodos_nomina: periodCount,
        recibos_pago: payrollCount,
        auditoria_logs: auditCount
      },
      connection: {
        database: sequelize.config.database,
        host: sequelize.config.host,
        port: sequelize.config.port
      }
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Error de base de datos', 
      message: error.message 
    });
  }
});

// Routes (solo si existen)
if (authRoutes) {
  app.use('/api/auth', authRoutes);
  console.log('📍 Ruta /api/auth registrada');
} else {
  console.log('⚠️  Ruta /api/auth NO registrada');
}

if (uploadRoutes) {
  app.use('/api/upload', uploadRoutes);
  console.log('📍 Ruta /api/upload registrada');
} else {
  console.log('⚠️  Ruta /api/upload NO registrada');
}

if (nominaRoutes) {
  app.use('/api/nomina', nominaRoutes);
  console.log('📍 Ruta /api/nomina registrada');
} else {
  console.log('⚠️  Ruta /api/nomina NO registrada');
}

if (auditRoutes) {
  app.use('/api/audit', auditRoutes);
  console.log('📍 Ruta /api/audit registrada');
} else {
  console.log('⚠️  Ruta /api/audit NO registrada');
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  const routesStatus = {
    auth: !!authRoutes,
    upload: !!uploadRoutes,
    nomina: !!nominaRoutes,
    audit: !!auditRoutes
  };
  
  res.status(200).json({ 
    status: 'OK', 
    message: 'Sistema de Nómina DH Vital funcionando',
    timestamp: new Date().toISOString(),
    routes: routesStatus,
    environment: process.env.NODE_ENV
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('💥 Error no manejado:', err.stack);
  res.status(500).json({ 
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Contacte al administrador'
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log('🔍 404 - Ruta no encontrada:', req.originalUrl);
  res.status(404).json({ 
    error: 'Endpoint no encontrado',
    path: req.originalUrl,
    available_endpoints: [
      'GET  /api/health',
      'GET  /api/debug/users',
      'GET  /api/debug/db',
      'POST /api/auth/login',
      'GET  /api/auth/verify',
      'POST /api/auth/logout',
      'POST /api/upload',
      'GET  /api/nomina',
      'GET  /api/audit'
    ]
  });
});

const PORT = process.env.PORT || 5000;

// Initialize database and start server
async function startServer() {
  try {
    console.log('🔗 Conectando a la base de datos...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Conexión a PostgreSQL establecida correctamente');
    
    // Sync database (en desarrollo)
    if (process.env.NODE_ENV === 'development') {
      console.log('🔄 Sincronizando base de datos...');
      await sequelize.sync({ force: false });
      console.log('✅ Base de datos sincronizada');
    }
    
    app.listen(PORT, () => {
      console.log('\n🚀 ==========================================');
      console.log('🚀 Servidor ejecutándose en puerto', PORT);
      console.log('📊 Ambiente:', process.env.NODE_ENV);
      console.log('🔗 Health check: http://localhost:' + PORT + '/api/health');
      console.log('👤 Debug Users: http://localhost:' + PORT + '/api/debug/users');
      console.log('🗄  Debug DB: http://localhost:' + PORT + '/api/debug/db');
      
      if (authRoutes) {
        console.log('🔐 Auth Login: POST http://localhost:' + PORT + '/api/auth/login');
      } else {
        console.log('❌ Auth Login: NO DISPONIBLE');
      }
      
      console.log('🚀 ==========================================\n');
    });
  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
}

startServer();