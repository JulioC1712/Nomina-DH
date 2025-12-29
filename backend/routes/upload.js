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

    for (const file of req.files) {
      try {
        console.log(`🔍 Procesando archivo: ${file.originalname}`);
        
        // Leer el archivo PDF
        const fileBuffer = fs.readFileSync(file.path);
        
        // Extraer datos del PDF (simulado por ahora)
        const pdfData = await PDFParser.extractData(fileBuffer);
        
        // Guardar archivo permanentemente
        const savedFile = await FileManager.saveFile(file, pdfData.periodo);
        
        // Crear registro en base de datos (simulado)
        const recordId = Date.now(); // ID temporal
        
        results.push({
          success: true,
          filename: file.originalname,
          savedAs: savedFile.ruta,
          extractedData: pdfData,
          recordId: recordId,
          message: 'PDF procesado correctamente'
        });
        
        // Mover archivo temporal a ubicación permanente
        const finalPath = `./storage/nominas/temp/${file.filename}`;
        const finalDir = path.dirname(finalPath);
        
        if (!fs.existsSync(finalDir)) {
          fs.mkdirSync(finalDir, { recursive: true });
        }
        
        fs.renameSync(file.path, finalPath);
        
      } catch (fileError) {
        console.error(`❌ Error procesando ${file.originalname}:`, fileError);
        
        // Eliminar archivo temporal si hay error
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        
        results.push({
          success: false,
          filename: file.originalname,
          error: fileError.message,
          message: 'Error al procesar PDF'
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const errorCount = results.filter(r => !r.success).length;

    console.log(`📊 Resultado del upload: ${successCount} exitosos, ${errorCount} errores`);

    res.json({
      success: true,
      message: `Procesados ${req.files.length} archivos`,
      summary: {
        total: req.files.length,
        successful: successCount,
        failed: errorCount
      },
      details: results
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