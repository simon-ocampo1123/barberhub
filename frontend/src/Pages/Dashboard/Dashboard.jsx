import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';
import logo from '../../assets/images/logo.png';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState({});
  const menuRef = useRef(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(userData));

    // 🔹 Petición al backend para obtener las estadísticas
    axios.get('http://localhost:3001/api/admin')
      .then((response) => {
        console.log('Respuesta del backend:', response.data); // Verifica la respuesta
        if (response.data) {
          setDashboardData(response.data);
        } else {
          console.error('La respuesta del backend está vacía.');
        }
        setLoading(false); // Desactiva el estado de carga
      })
      .catch((error) => {
        console.error('Error al obtener datos del panel:', error);
        setDashboardData({}); // Limpia los datos en caso de error
        setLoading(false); // Desactiva el estado de carga
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const renderDashboardContent = () => {
    if (loading) {
      return <div>Cargando...</div>;
    }

    if (!user) {
      return <div>No autorizado</div>;
    }

    switch (user.rol) {
      case 'administrador':
        return renderAdminDashboard();
      case 'barbero':
        return renderBarberDashboard();
      default:
        return renderUserDashboard();
    }
  };

  const renderAdminDashboard = () => (
    <>
      <div className="admin-dashboard">
        <div className="admin-header">
          <h1 className="admin-title">Panel de Administrador</h1>
        </div>
        {/* Métricas - Primera fila */}
        <div className="metrics-row">
          {/* Ingresos */}
          <div className="metric-card">
            <div className="icon-container income-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="20" x2="12" y2="10"></line>
                <line x1="18" y1="20" x2="18" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="16"></line>
              </svg>
            </div>
            <div className="metric-content">
              <h3 className="metric-title">Ingresos</h3>
              <p className="metric-value">{dashboardData.ingresos ?? 0} este mes</p>
            </div>
          </div>

          {/* Citas Totales */}
          <div className="metric-card">
            <div className="icon-container appointments-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
            </div>
            <div className="metric-content">
              <h3 className="metric-title">Citas Totales</h3>
              <p className="metric-value">{dashboardData.totalCitas ?? 0} esta semana</p>
            </div>
          </div>

          {/* Barberos Activos */}
          <div className="metric-card">
            <div className="icon-container barbers-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <circle cx="12" cy="10" r="3"></circle>
                <path d="M7 20.662V19c0-1.657 2.239-3 5-3s5 1.343 5 3v1.662"></path>
              </svg>
            </div>
            <div className="metric-content">
              <h3 className="metric-title">Barberos Activos</h3>
              <p className="metric-value">{dashboardData.barberosActivos ?? 0} barberos activos</p>
            </div>
          </div>
        </div>

        {/* Métricas - Segunda fila */}
        <div className="metrics-row-half">
          {/* Citas completadas */}
          <div className="metric-card">
            <div className="icon-container completed-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                <path d="m9 14 2 2 4-4"></path>
              </svg>
            </div>
            <div className="metric-content">
              <h3 className="metric-title">Citas completadas</h3>
              <p className="metric-value">{dashboardData.citasCompletadas ?? 0} este mes</p>
            </div>
          </div>

          {/* Clientes Registrados */}
          <div className="metric-card">
            <div className="icon-container clients-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <div className="metric-content">
              <h3 className="metric-title">Clientes Registrados</h3>
              <p className="metric-value">{dashboardData.clientesRegistrados ?? 0} en total</p>
            </div>
          </div>
        </div>

        {/* Gestión - Tarjetas grandes */}
        <div className="management-row">
          {/* Gestión de Barbería */}
          <div className="management-card">
            <h3 className="management-title">Gestión de Barbería</h3>
            <p className="management-description">Modifica la información de tu barbería, horarios y servicios.</p>
            <button className="admin-button">Administrar</button>
          </div>

          {/* Gestión de Barberos */}
          <div className="management-card">
            <h3 className="management-title">Gestión de Barberos</h3>
            <p className="management-description">Añade o elimina barberos.</p>
            <button className="admin-button" onClick={() => navigate('/AdminBarbero')}>
              Administrar
            </button>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="logo">
          <img src={logo} alt="Logo Barber Hub" className="logo-image" />
        </div>
        <ul className="nav-links">
          {user ? (
            <li className="user-menu-container" ref={menuRef}>
              <button className="user-profile-button" onClick={() => setMenuOpen(!menuOpen)}>
                {user.nombre}
              </button>
              {menuOpen && (
                <div className="user-dropdown-menu">
                  <button onClick={handleLogout} className="menu-option logout">
                    Cerrar Sesión
                  </button>
                  <button className="menu-option logout" onClick={() => navigate('/')}>
                      Volver
                  </button>
                </div>
              )}
            </li>
          ) : (
            <li>
              <a href="#login" className="login-btn">
                LOGIN/SIGN UP
              </a>
            </li>
          )}
        </ul>
      </nav>

      <div className="dashboard-content">{renderDashboardContent()}</div>
    </div>
  );
}