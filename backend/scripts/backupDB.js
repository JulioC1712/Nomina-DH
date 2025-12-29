const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

class DatabaseBackup {
  constructor() {
    this.backupDir = path.join(__dirname, 'backups');
    this.ensureBackupDir();
  }

  ensureBackupDir() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
      console.log('✅ Directorio de backups creado:', this.backupDir);
    }
  }

  getBackupFileName() {
    const date = new Date();
    const timestamp = date.toISOString()
      .replace(/:/g, '-')
      .replace(/\..+/, '')
      .replace('T', '_');
    return `backup_nomina_${timestamp}.sql`;
  }

  async createBackup() {
    return new Promise((resolve, reject) => {
      const backupFile = path.join(this.backupDir, this.getBackupFileName());
      
      const command = `pg_dump -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${process.env.DB_NAME} -F c -f "${backupFile}"`;
      
      console.log('🔄 Creando respaldo de base de datos...');
      console.log('   Archivo:', backupFile);

      // Configurar environment con password
      const env = {
        ...process.env,
        PGPASSWORD: process.env.DB_PASSWORD
      };

      exec(command, { env }, (error, stdout, stderr) => {
        if (error) {
          console.error('❌ Error creando respaldo:', error);
          reject(error);
          return;
        }

        if (stderr) {
          console.warn('⚠️ Advertencias:', stderr);
        }

        // Verificar que el archivo se creó
        if (fs.existsSync(backupFile)) {
          const stats = fs.statSync(backupFile);
          console.log('✅ Respaldo creado exitosamente');
          console.log('   Tamaño:', (stats.size / 1024 / 1024).toFixed(2), 'MB');
          console.log('   Ubicación:', backupFile);
          
          resolve({
            success: true,
            file: backupFile,
            size: stats.size,
            timestamp: new Date()
          });
        } else {
          reject(new Error('El archivo de respaldo no se creó'));
        }
      });
    });
  }

  async listBackups() {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(file => file.endsWith('.sql'))
        .map(file => {
          const filePath = path.join(this.backupDir, file);
          const stats = fs.statSync(filePath);
          return {
            name: file,
            path: filePath,
            size: stats.size,
            created: stats.birthtime,
            sizeMB: (stats.size / 1024 / 1024).toFixed(2)
          };
        })
        .sort((a, b) => b.created - a.created);

      return files;
    } catch (error) {
      console.error('Error listando backups:', error);
      return [];
    }
  }

  async cleanupOldBackups(daysToKeep = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const backups = await this.listBackups();
      const oldBackups = backups.filter(backup => backup.created < cutoffDate);

      console.log(`🗑️ Eliminando backups antiguos (más de ${daysToKeep} días)...`);
      
      for (const backup of oldBackups) {
        fs.unlinkSync(backup.path);
        console.log('   Eliminado:', backup.name);
      }

      console.log(`✅ ${oldBackups.length} backups antiguos eliminados`);
      return oldBackups.length;
    } catch (error) {
      console.error('Error en cleanup:', error);
      return 0;
    }
  }
}

// Uso del script
async function main() {
  const backupManager = new DatabaseBackup();

  try {
    // Crear nuevo respaldo
    const result = await backupManager.createBackup();
    
    // Listar todos los backups
    const backups = await backupManager.listBackups();
    console.log('\n📋 Backups disponibles:');
    backups.forEach((backup, index) => {
      console.log(`   ${index + 1}. ${backup.name} (${backup.sizeMB} MB) - ${backup.created.toLocaleString()}`);
    });

    // Limpiar backups antiguos (opcional)
    if (backups.length > 10) {
      await backupManager.cleanupOldBackups(7); // Mantener solo 7 días
    }

  } catch (error) {
    console.error('💥 Error en proceso de respaldo:', error);
    process.exit(1);
  }
}

// Si se ejecuta directamente
if (require.main === module) {
  main();
}

module.exports = DatabaseBackup;