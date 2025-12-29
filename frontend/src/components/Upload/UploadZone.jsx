import React, { useState } from 'react';
import './UploadZone.css';

const UploadZone = () => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    setFiles(selectedFiles);
    console.log('Archivos seleccionados:', selectedFiles);
    
    // Aquí puedes agregar la lógica para subir los archivos
    // Por ejemplo: uploadFiles(selectedFiles);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(event.dataTransfer.files);
    setFiles(droppedFiles);
    console.log('Archivos arrastrados:', droppedFiles);
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      alert('Por favor, selecciona archivos primero');
      return;
    }

    // Aquí implementarías la subida real a tu backend
    console.log('Subiendo archivos:', files);
    
    // Ejemplo con FormData:
    // const formData = new FormData();
    // files.forEach(file => formData.append('files', file));
    
    // try {
    //   const response = await fetch('/api/upload', {
    //     method: 'POST',
    //     body: formData
    //   });
    //   // Manejar respuesta
    // } catch (error) {
    //   console.error('Error subiendo archivos:', error);
    // }
  };

  return (
    <div className="upload-zone-container">
      <h2>Zona de Subida de Archivos</h2>
      
      {/* Zona de arrastrar y soltar */}
      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${isDragging ? '#007bff' : '#ccc'}`,
          borderRadius: '8px',
          padding: '40px',
          textAlign: 'center',
          backgroundColor: isDragging ? '#f0f8ff' : '#f9f9f9',
          marginBottom: '20px',
          transition: 'all 0.3s ease'
        }}
      >
        <p>Arrastra y suelta archivos aquí</p>
        <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
          o
        </p>
        
        {/* Input de archivo */}
        <label style={{
          display: 'inline-block',
          marginTop: '10px',
          padding: '10px 20px',
          backgroundColor: '#007bff',
          color: 'white',
          borderRadius: '4px',
          cursor: 'pointer'
        }}>
          Seleccionar Archivos
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {/* Vista previa de archivos */}
      {files.length > 0 && (
        <div className="files-preview" style={{ marginTop: '20px' }}>
          <h3>Archivos seleccionados ({files.length}):</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {files.map((file, index) => (
              <li key={index} style={{
                padding: '10px',
                margin: '5px 0',
                backgroundColor: '#f5f5f5',
                borderRadius: '4px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{file.name}</span>
                <span style={{ fontSize: '12px', color: '#666' }}>
                  {(file.size / 1024).toFixed(2)} KB
                </span>
              </li>
            ))}
          </ul>

          {/* Botón de subir */}
          <button
            onClick={handleUpload}
            style={{
              marginTop: '20px',
              padding: '12px 24px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Subir Archivos
          </button>

          {/* Botón para limpiar */}
          <button
            onClick={() => setFiles([])}
            style={{
              marginTop: '20px',
              marginLeft: '10px',
              padding: '12px 24px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Limpiar
          </button>
        </div>
      )}

      {/* Información */}
      <div style={{ marginTop: '30px', fontSize: '14px', color: '#666' }}>
        <p><strong>Formatos soportados:</strong> PDF, JPG, PNG, DOC, XLS (hasta 10MB cada uno)</p>
      </div>
    </div>
  );
};

export default UploadZone;