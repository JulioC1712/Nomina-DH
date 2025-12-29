const { Usuario } = require('../models');
require('dotenv').config();

class AdminManager {
  constructor() {
    this.validateEnvironment();
  }

  validateEnvironment() {
    if (!process.env.DB_HOST || !process.env.DB_NAME) {
      throw new Error('❌ Variables de entorno de base de datos no configuradas');
    }
  }

  async createAdminUser(username, password, email) {
    try {
      console.log('👤 Creando usuario administrador...');
      console.log('   Username:', username);
      console.log('   Email:', email);

      // Verificar si el usuario ya existe
      const existingUser = await Usuario.findOne({
        where: { 
          $or: [
            { username: username },
            { email: email }
          ]
        }
      });

      if (existingUser) {
        console.log('⚠️ Usuario ya existe:');
        console.log('   ID:', existingUser.id);
        console.log('   Username:', existingUser.username);
        console.log('   Email:', existingUser.email);
        console.log('   Activo:', existingUser.activo);
        
        const update = await this.prompt('¿Actualizar usuario existente? (s/n): ');
        if (update.toLowerCase() !== 's') {
          console.log('❌ Operación cancelada');
          return null;
        }

        // Actualizar usuario existente
        await existingUser.update({
          password_hash: password, // Se encripta automáticamente en el hook
          activo: true
        });

        console.log('✅ Usuario administrador actualizado');
        return existingUser;
      }

      // Crear nuevo usuario
      const adminUser = await Usuario.create({
        username: username,
        password_hash: password, // Se encripta automáticamente
        email: email,
        activo: true
      });

      console.log('✅ Usuario administrador creado exitosamente');
      console.log('   ID:', adminUser.id);
      console.log('   Username:', adminUser.username);
      console.log('   Email:', adminUser.email);
      console.log('   Activo:', adminUser.activo);
      console.log('   Creado:', adminUser.createdAt);

      return adminUser;

    } catch (error) {
      console.error('💥 Error creando usuario administrador:', error);
      throw error;
    }
  }

  async listAdminUsers() {
    try {
      console.log('📋 Listando usuarios administradores...');
      
      const adminUsers = await Usuario.findAll({
        where: { activo: true },
        attributes: ['id', 'username', 'email', 'last_login', 'createdAt'],
        order: [['createdAt', 'DESC']]
      });

      console.log(`👥 ${adminUsers.length} usuarios administradores encontrados:`);
      
      adminUsers.forEach((user, index) => {
        console.log(`\n   ${index + 1}. ${user.username}`);
        console.log('      ID:', user.id);
        console.log('      Email:', user.email);
        console.log('      Último login:', user.last_login ? user.last_login.toLocaleString() : 'Nunca');
        console.log('      Creado:', user.createdAt.toLocaleString());
      });

      return adminUsers;
    } catch (error) {
      console.error('Error listando usuarios:', error);
      return [];
    }
  }

  async deactivateUser(username) {
    try {
      const user = await Usuario.findOne({ where: { username } });
      
      if (!user) {
        console.log('❌ Usuario no encontrado:', username);
        return false;
      }

      await user.update({ activo: false });
      console.log('✅ Usuario desactivado:', username);
      return true;

    } catch (error) {
      console.error('Error desactivando usuario:', error);
      return false;
    }
  }

  prompt(question) {
    return new Promise((resolve) => {
      const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
      });

      readline.question(question, (answer) => {
        readline.close();
        resolve(answer);
      });
    });
  }
}

// Función principal para uso por línea de comandos
async function main() {
  const adminManager = new AdminManager();
  const args = process.argv.slice(2);

  try {
    if (args.length === 0) {
      // Modo interactivo
      console.log('🎯 CREADOR DE USUARIOS ADMINISTRADORES\n');
      
      const username = await adminManager.prompt('Username: ');
      const password = await adminManager.prompt('Password: ');
      const email = await adminManager.prompt('Email: ');

      if (!username || !password || !email) {
        console.log('❌ Todos los campos son obligatorios');
        process.exit(1);
      }

      await adminManager.createAdminUser(username, password, email);
      
    } else if (args[0] === '--list') {
      // Listar usuarios
      await adminManager.listAdminUsers();
      
    } else if (args[0] === '--create' && args.length >= 4) {
      // Crear usuario con parámetros
      const username = args[1];
      const password = args[2];
      const email = args[3];
      
      await adminManager.createAdminUser(username, password, email);
      
    } else if (args[0] === '--deactivate' && args[1]) {
      // Desactivar usuario
      await adminManager.deactivateUser(args[1]);
      
    } else {
      console.log(`
🤖 USO: node createAdmin.js [OPCIONES]

Opciones:
  --list                    Listar usuarios administradores
  --create <user> <pass> <email>  Crear nuevo usuario
  --deactivate <username>   Desactivar usuario

Ejemplos:
  node createAdmin.js --list
  node createAdmin.js --create juan password123 juan@empresa.com
  node createAdmin.js --deactivate juan

Modo interactivo (sin parámetros):
  node createAdmin.js
      `);
    }

  } catch (error) {
    console.error('💥 Error en el proceso:', error);
    process.exit(1);
  }
}

// Si se ejecuta directamente
if (require.main === module) {
  main();
}

module.exports = AdminManager;