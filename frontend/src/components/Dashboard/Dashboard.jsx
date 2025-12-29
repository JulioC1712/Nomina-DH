import React, { useState, useEffect } from 'react';
import nominaService from '../../services/nominaService';

const Dashboard = () => {
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSystemStatus = async () => {
      try {
        const status = await nominaService.getHealth();
        setSystemStatus(status);
      } catch (error) {
        console.error('Error checking system status:', error);
        setSystemStatus({ status: 'ERROR', message: 'No se pudo conectar al servidor' });
      } finally {
        setLoading(false);
      }
    };

    checkSystemStatus();
  }, []);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="loading-spinner"></div>
        <span className="ms-2">Cargando dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 mb-1 text-primary-dh">Dashboard</h1>
          <p className="text-muted mb-0">Sistema de Gestión de Nóminas - DH Vital</p>
        </div>
        <div className="badge bg-success">
          <i className="fas fa-circle me-1" style={{ fontSize: '0.6em' }}></i>
          Conectado
        </div>
      </div>

      {/* Sistema Status */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card card-dh-vital">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-server me-2"></i>
                Estado del Sistema
              </h5>
              {systemStatus && (
                <div className="row">
                  <div className="col-md-6">
                    <p><strong>Estado:</strong> 
                      <span className={`badge ms-2 ${
                        systemStatus.status === 'OK' ? 'bg-success' : 'bg-danger'
                      }`}>
                        {systemStatus.status}
                      </span>
                    </p>
                    <p><strong>Mensaje:</strong> {systemStatus.message}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Timestamp:</strong> {new Date(systemStatus.timestamp).toLocaleString()}</p>
                    <p><strong>Rutas disponibles:</strong> 
                      {systemStatus.routes && Object.entries(systemStatus.routes).map(([route, available]) => (
                        <span key={route} className={`badge ms-1 ${available ? 'bg-success' : 'bg-secondary'}`}>
                          {route}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Métricas (Placeholder) */}
      <div className="row">
        <div className="col-md-3 mb-4">
          <div className="card card-dh-vital text-center">
            <div className="card-body">
              <div className="text-primary mb-2">
                <i className="fas fa-file-pdf fa-2x"></i>
              </div>
              <h3 className="card-title">0</h3>
              <p className="card-text text-muted">PDFs Procesados</p>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 mb-4">
          <div className="card card-dh-vital text-center">
            <div className="card-body">
              <div className="text-success mb-2">
                <i className="fas fa-users fa-2x"></i>
              </div>
              <h3 className="card-title">0</h3>
              <p className="card-text text-muted">Empleados</p>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 mb-4">
          <div className="card card-dh-vital text-center">
            <div className="card-body">
              <div className="text-warning mb-2">
                <i className="fas fa-calendar-alt fa-2x"></i>
              </div>
              <h3 className="card-title">0</h3>
              <p className="card-text text-muted">Periodos</p>
            </div>
          </div>
        </div>
        
        <div className="col-md-3 mb-4">
          <div className="card card-dh-vital text-center">
            <div className="card-body">
              <div className="text-info mb-2">
                <i className="fas fa-database fa-2x"></i>
              </div>
              <h3 className="card-title">0</h3>
              <p className="card-text text-muted">Registros</p>
            </div>
          </div>
        </div>
      </div>

      {/* Próximas Funcionalidades */}
      <div className="row">
        <div className="col-12">
          <div className="card card-dh-vital">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-rocket me-2"></i>
                Próximas Funcionalidades
              </h5>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <div className="d-flex align-items-center">
                    <div className="bg-primary text-white rounded-circle p-2 me-3">
                      <i className="fas fa-upload"></i>
                    </div>
                    <div>
                      <h6 className="mb-1">Carga Masiva de PDFs</h6>
                      <small className="text-muted">Drag & drop de archivos Profit Plus</small>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="d-flex align-items-center">
                    <div className="bg-success text-white rounded-circle p-2 me-3">
                      <i className="fas fa-search"></i>
                    </div>
                    <div>
                      <h6 className="mb-1">Búsqueda Avanzada</h6>
                      <small className="text-muted">Filtros por cédula, nombre, fechas</small>
                    </div>
                  </div>
                </div>
                <div className="col-md-4 mb-3">
                  <div className="d-flex align-items-center">
                    <div className="bg-warning text-white rounded-circle p-2 me-3">
                      <i className="fas fa-chart-bar"></i>
                    </div>
                    <div>
                      <h6 className="mb-1">Reportes y Estadísticas</h6>
                      <small className="text-muted">Métricas y análisis de nóminas</small>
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

export default Dashboard;