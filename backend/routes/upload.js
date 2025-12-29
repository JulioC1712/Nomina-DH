const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const PDFParser = require('../utils/pdfParser');
const FileManager = require('../utils/fileManager');

const router = express.Router();

// Configuración de multer para upload de PDFs
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './storage/uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB límite
    files: 20 // Máximo 20 archivos por request
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos PDF'), false);
    }
  }
});

// POST /api/upload - Upload de PDFs
router.post('/', authenticateToken, upload.array('file'), async (req, res) => {
  try {
    console.log('📤 Upload recibido:', req.files?.length || 0, 'archivos');
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'No se proporcionaron archivos' 
      });
    }

    const results = [];
    const errors = [];

    for (const file of req.files) {
      try {
        console.log(`🔍 Procesando archivo: ${file.originalname}`);
        
        // Leer el archivo PDF
        const fileBuffer = fs.readFileSync(file.path);
        
        // Extraer datos del PDF
        const pdfData = await PDFParser.extractData(fileBuffer);
        
        // Crear estructura de carpetas para el archivo final
        const year = new Date().getFullYear();
        const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
        const finalDir = `./storage/nominas/${year}/${month}`;
        
        // Asegurar que la carpeta existe
        if (!fs.existsSync(finalDir)) {
          fs.mkdirSync(finalDir, { recursive: true });
          console.log(`📁 Carpeta creada: ${finalDir}`);
        }
        
        // Generar nombre único para el archivo final
        const safeName = file.originalname
          .replace(/\.[^/.]+$/, "") // Remove extension
          .replace(/[^a-z0-9]/gi, '_')
          .toLowerCase();
        
        const finalFileName = `${safeName}_${Date.now()}_${Math.round(Math.random() * 1E9)}.pdf`;
        const finalPath = path.join(finalDir, finalFileName);
        
        // Mover archivo a ubicación final
        fs.renameSync(file.path, finalPath);
        console.log(`✅ Archivo guardado en: ${finalPath}`);
        
        // Generar hash MD5 del archivo
        const crypto = require('crypto');
        const hash = crypto.createHash('md5').update(fileBuffer).digest('hex');
        
        results.push({
          success: true,
          filename: file.originalname,
          savedAs: finalPath,
          extractedData: pdfData,
          fileHash: hash,
          recordId: Date.now(),
          message: 'PDF procesado correctamente'
        });
        
      } catch (fileError) {
        console.error(`❌ Error procesando ${file.originalname}:`, fileError.message);
        
        // Limpiar archivo temporal si existe
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        
        errors.push({
          filename: file.originalname,
          error: fileError.message,
          message: 'Error al procesar PDF'
        });
      }
    }

    const successCount = results.length;
    const errorCount = errors.length;

    console.log(`📊 Resultado del upload: ${successCount} exitosos, ${errorCount} errores`);

    res.json({
      success: true,
      message: `Procesados ${req.files.length} archivos`,
      summary: {
        total: req.files.length,
        successful: successCount,
        failed: errorCount
      },
      details: [...results, ...errors.map(e => ({ success: false, ...e }))]
    });

  } catch (error) {
    console.error('💥 Error general en upload:', error);
    
    // Limpiar archivos temporales en caso de error general
    if (req.files) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Error interno del servidor',
      message: error.message 
    });
  }
});

module.exports = router;