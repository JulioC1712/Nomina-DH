const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class FileManager {
  static async saveFile(file, periodo) {
    try {
      // Leer archivo para generar hash
      const fileBuffer = fs.readFileSync(file.path);
      const hash = crypto.createHash('md5').update(fileBuffer).digest('hex');
      
      // Extraer año y mes del periodo
      const year = new Date().getFullYear();
      const month = new Date().getMonth() + 1;
      
      // Crear estructura de carpetas: /nominas/año/mes/
      const baseDir = './storage/nominas';
      const yearDir = path.join(baseDir, year.toString());
      const monthDir = path.join(yearDir, month.toString().padStart(2, '0'));
      
      if (!fs.existsSync(monthDir)) {
        fs.mkdirSync(monthDir, { recursive: true });
      }
      
      // Generar nombre único para el archivo
      const timestamp = Date.now();
      const random = Math.round(Math.random() * 1E9);
      const originalName = path.parse(file.originalname).name;
      const safeName = originalName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const fileName = `${safeName}_${timestamp}_${random}.pdf`;
      
      const finalPath = path.join(monthDir, fileName);
      
      // Mover archivo a ubicación final
      fs.renameSync(file.path, finalPath);
      
      return {
        ruta: finalPath,
        hash: hash,
        filename: fileName,
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype
      };
    } catch (error) {
      console.error('Error guardando archivo:', error);
      throw error;
    }
  }

  static async checkDuplicate(hash) {
    // Por ahora siempre retorna false
    // En producción, buscaría en la base de datos
    return false;
  }
}

module.exports = FileManager;