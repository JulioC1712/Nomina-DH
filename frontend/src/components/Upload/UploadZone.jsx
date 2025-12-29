import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import nominaService from '../../services/nominaService';

const UploadZone = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const onDrop = useCallback(async (acceptedFiles) => {
    setSelectedFiles(acceptedFiles);
    setUploadResults([]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true
  });

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      alert('Por favor selecciona al menos un archivo PDF');
      return;
    }

    setUploading(true);
    setUploadResults([]);

    const results = [];

    for (const file of selectedFiles) {
      try {
        console.log('Subiendo archivo:', file.name);
        const result = await nominaService.uploadPDF(file);
        results.push({
          file: file.name,
          status: 'success',
          message: 'PDF procesado correctamente',
          data: result
        });
      } catch (error) {
        console.error('Error subiendo archivo:', error);
        results.push({
          file: file.name,
          status: 'error',
          message: error.message || 'Error al procesar PDF'
        });
      }
    }

    setUploadResults(results);
    setUploading(false);
    setSelectedFiles([]);
  };

  const removeFile = (index) => {
    const newFiles = [...selectedFiles];
    newFiles.splice(index, 1);
    setSelectedFiles(newFiles);
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card card-dh-vital">
            <div className="card-header bg-primary text-white">
              <h5 className="card-title mb-0">
                <i className="fas fa-upload me-2"></i>
                Carga de PDFs de Nómina
              </h5>
            </div>
            <div className="card-body">
              {/* Información inicial */}
              <div className="alert alert-info mb-4">
                <i className="fas fa-info-circle me-2"></i>
                <strong>Importante:</strong> Sube archivos PDF generados por Profit Plus. 
                El sistema extraerá automáticamente los datos de nómina.
              </div>

              {/* Zona de Drop */}
              <div
                {...getRootProps()}
                className={`drop-zone p-5 text-center border rounded ${
                  isDragActive ? 'drag-active' : ''
                }`}
                style={{ 
                  borderStyle: 'dashed', 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                <input {...getInputProps()} />
                <div>
                  <i className="fas fa-cloud-upload-alt fa-3x mb-3 text-primary"></i>
                  <h5 className="mb-2">
                    {isDragActive ? '🟢 Suelta los PDFs aquí...' : '📁 Arrastra PDFs aquí o haz clic para seleccionar'}
                  </h5>
                  <p className="text-muted mb-0">
                    Formatos aceptados: PDF • Máximo 10MB por archivo
                  </p>
                  <small className="text-muted">
                    Puedes seleccionar múltiples archivos simultáneamente
                  </small>
                </div>
              </div>

              {/* Archivos seleccionados */}
              {selectedFiles.length > 0 && (
                <div className="mt-4">
                  <h6 className="mb-3">
                    <i className="fas fa-file-pdf me-2 text-danger"></i>
                    Archivos seleccionados ({selectedFiles.length})
                  </h6>
                  <div className="list-group">
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <i className="fas fa-file-pdf text-danger me-2"></i>
                          <span className="fw-medium">{file.name}</span>
                          <small className="text-muted ms-2">
                            ({(file.size / 1024 / 1024).toFixed(2)} MB)
                          </small>
                        </div>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile(index);
                          }}
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Botón de upload */}
                  <div className="mt-4">
                    <button
                      className="btn btn-primary btn-lg w-100"
                      onClick={handleUpload}
                      disabled={uploading}
                    >
                      {uploading ? (
                        <>
                          <span className="loading-spinner me-2"></span>
                          Procesando {selectedFiles.length} archivo(s)...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane me-2"></i>
                          Procesar {selectedFiles.length} PDF(s)
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Estado de Upload */}
              {uploading && (
                <div className="alert alert-info mt-3">
                  <div className="d-flex align-items-center">
                    <div className="loading-spinner me-2"></div>
                    <div>
                      <strong>Procesando archivos...</strong>
                      <div className="small">Por favor, espera unos momentos.</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Resultados del Upload */}
              {uploadResults.length > 0 && (
                <div className="mt-4">
                  <h6>
                    <i className="fas fa-clipboard-check me-2 text-success"></i>
                    Resultados del Procesamiento
                  </h6>
                  <div className="accordion" id="uploadResultsAccordion">
                    {uploadResults.map((result, index) => (
                      <div key={index} className="accordion-item">
                        <h2 className="accordion-header">
                          <button
                            className={`accordion-button ${index === 0 ? '' : 'collapsed'}`}
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target={`#collapse${index}`}
                          >
                            <div className="d-flex align-items-center w-100">
                              <i className={`fas ${
                                result.status === 'success' 
                                  ? 'fa-check-circle text-success' 
                                  : 'fa-exclamation-triangle text-danger'
                              } me-2`}></i>
                              <span className="fw-medium">{result.file}</span>
                              <span className={`badge ms-auto ${
                                result.status === 'success' ? 'bg-success' : 'bg-danger'
                              }`}>
                                {result.status === 'success' ? 'Éxito' : 'Error'}
                              </span>
                            </div>
                          </button>
                        </h2>
                        <div
                          id={`collapse${index}`}
                          className={`accordion-collapse collapse ${index === 0 ? 'show' : ''}`}
                          data-bs-parent="#uploadResultsAccordion"
                        >
                          <div className="accordion-body">
                            <p>{result.message}</p>
                            {result.data && (
                              <div className="mt-2">
                                <small className="text-muted">Datos extraídos:</small>
                                <pre className="bg-light p-2 rounded small mt-1">
                                  {JSON.stringify(result.data, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Información adicional */}
              <div className="mt-5">
                <div className="row">
                  <div className="col-md-6">
                    <div className="card bg-light">
                      <div className="card-body">
                        <h6 className="card-title">
                          <i className="fas fa-question-circle me-2 text-primary"></i>
                          ¿Cómo funciona?
                        </h6>
                        <ol className="small">
                          <li>Selecciona o arrastra tus PDFs de Profit Plus</li>
                          <li>El sistema extraerá automáticamente los datos</li>
                          <li>Los datos se guardan en la base de datos</li>
                          <li>Puedes consultarlos en el Dashboard</li>
                        </ol>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card bg-light">
                      <div className="card-body">
                        <h6 className="card-title">
                          <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
                          Requisitos
                        </h6>
                        <ul className="small mb-0">
                          <li>Solo archivos PDF (no imágenes escaneadas)</li>
                          <li>Máximo 10MB por archivo</li>
                          <li>Estructura estándar de Profit Plus</li>
                          <li>Deben contener datos de nómina completos</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadZone;