const pdfParse = require('pdf-parse');
const crypto = require('crypto');

class PDFParser {
  static async extractData(pdfBuffer) {
    try {
      // Extraer texto del PDF
      const data = await pdfParse(pdfBuffer);
      const text = data.text;
      
      // Generar hash único del PDF
      const hash = crypto.createHash('md5').update(pdfBuffer).digest('hex');
      
      // Simular extracción de datos de Profit Plus
      // En producción, aquí irían los regex específicos
      
      // Buscar cédula (formato: 001-1234567-8 o similar)
      const cedulaMatch = text.match(/(\d{3}-\d{7}-\d{1})|(\d{11})/);
      const cedula = cedulaMatch ? cedulaMatch[0] : 'NO_ENCONTRADA';
      
      // Buscar nombre (asumiendo formato "NOMBRE: Juan Pérez")
      const nombreMatch = text.match(/NOMBRE[:\s]+([A-ZÁÉÍÓÚÑ\s]+)/i);
      const nombre = nombreMatch ? nombreMatch[1].trim() : 'NO_ENCONTRADO';
      
      // Buscar sueldo neto
      const sueldoMatch = text.match(/(?:SUELDO|TOTAL|NETO)[:\s]+\$?\s*([\d,]+\.?\d*)/i);
      const sueldoNeto = sueldoMatch ? parseFloat(sueldoMatch[1].replace(',', '')) : 0;
      
      // Buscar periodo (mes/año)
      const periodoMatch = text.match(/(?:PERIODO|MES)[:\s]+([A-Z]+)\s*(\d{4})/i);
      const periodo = periodoMatch ? `${periodoMatch[1]} ${periodoMatch[2]}` : 'NO_ENCONTRADO';
      
      return {
        cedula: cedula,
        nombre_completo: nombre,
        sueldo_base: sueldoNeto * 0.8, // Simulación
        asignaciones: sueldoNeto * 0.1, // Simulación
        deducciones: sueldoNeto * 0.1, // Simulación
        total_neto: sueldoNeto,
        periodo: periodo,
        hash_archivo: hash,
        texto_extraido: text.substring(0, 500) + '...' // Primeros 500 caracteres
      };
    } catch (error) {
      console.error('Error parseando PDF:', error);
      throw new Error('No se pudo extraer datos del PDF');
    }
  }
}

module.exports = PDFParser;