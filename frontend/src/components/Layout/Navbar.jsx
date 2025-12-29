import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    if (window.confirm('¿Está seguro de que desea cerrar sesión?')) {
      await logout();
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-dh-vital">
      <div className="container-fluid">
        <span className="navbar-brand">
          <i className="fas fa-file-invoice-dollar me-2"></i>
          DH Vital - Nóminas
        </span>
        
        <div className="navbar-nav ms-auto">
          <div className="nav-item dropdown">
            <button
              className="btn btn-link nav-link dropdown-toggle text-white"
              type="button"
              data-bs-toggle="dropdown"
            >
              <i className="fas fa-user-circle me-1"></i>
              {user?.username}
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <span className="dropdown-item-text">
                  <small>Conectado como</small><br />
                  <strong>{user?.username}</strong>
                </span>
              </li>
              <li><hr className="dropdown-divider" /></li>
              <li>
                <button className="dropdown-item" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt me-2"></i>
                  Cerrar Sesión
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;