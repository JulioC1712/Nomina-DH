import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  const menuItems = [
    {
      path: '/dashboard',
      icon: 'fas fa-tachometer-alt',
      label: 'Dashboard',
      description: 'Vista general del sistema'
    },
    {
      path: '/upload',
      icon: 'fas fa-upload',
      label: 'Cargar PDFs',
      description: 'Subir recibos de pago'
    }
  ];

  const upcomingItems = [
    {
      icon: 'fas fa-table',
      label: 'Consulta de Nóminas',
      status: 'Próximo'
    },
    {
      icon: 'fas fa-file-pdf',
      label: 'Visualizar PDFs',
      status: 'Próximo'
    },
    {
      icon: 'fas fa-history',
      label: 'Auditoría',
      status: 'Próximo'
    },
    {
      icon: 'fas fa-chart-bar',
      label: 'Reportes',
      status: 'Próximo'
    }
  ];

  return (
    <div className="sidebar d-flex flex-column h-100 bg-white border-end" style={{ width: '250px' }}>
      {/* Logo y título */}
      <div className="sidebar-header p-3 border-bottom">
        <div className="d-flex align-items-center">
          <div className="bg-primary rounded-circle p-2 me-2">
            <i className="fas fa-file-invoice-dollar text-white"></i>
          </div>
          <div>
            <h6 className="mb-0 fw-bold">DH Vital</h6>
            <small className="text-muted">Sistema de Nóminas</small>
          </div>
        </div>
      </div>

      {/* Menú principal */}
      <nav className="sidebar-nav flex-grow-1 p-3">
        <h6 className="text-uppercase small text-muted mb-3">MENÚ PRINCIPAL</h6>
        
        <ul className="nav flex-column">
          {menuItems.map((item) => (
            <li className="nav-item mb-2" key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) => 
                  `nav-link rounded-pill px-3 py-2 d-flex align-items-center ${
                    isActive ? 'bg-primary text-white' : 'text-dark hover-bg-light'
                  }`
                }
              >
                <i className={`${item.icon} me-3`}></i>
                <div>
                  <div className="fw-medium">{item.label}</div>
                  <small className="opacity-75">{item.description}</small>
                </div>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Separador */}
        <hr className="my-4" />

        {/* Próximas funcionalidades */}
        <div>
          <h6 className="text-uppercase small text-muted mb-3">PRÓXIMAMENTE</h6>
          <ul className="nav flex-column">
            {upcomingItems.map((item, index) => (
              <li className="nav-item mb-2" key={index}>
                <div className="nav-link rounded-pill px-3 py-2 d-flex align-items-center text-muted">
                  <i className={`${item.icon} me-3`}></i>
                  <div className="flex-grow-1">
                    <div className="fw-medium">{item.label}</div>
                  </div>
                  <span className="badge bg-secondary rounded-pill">{item.status}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Footer del sidebar */}
      <div className="sidebar-footer p-3 border-top bg-light">
        <div className="text-center">
          <small className="text-muted d-block">v1.0.0</small>
          <small className="text-muted">© 2024 DH Vital</small>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;