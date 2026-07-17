import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, User, Mail, Phone, Calendar as CalendarIcon, ChevronRight } from 'lucide-react';
import './Profile.css';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  if (!user) return null;

  return (
    <div className="profile-container">
      {/* Header Area */}
      <div className="profile-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </button>
        <h2>Perfil</h2>
      </div>

      <div className="profile-content">
        {/* Cabecera del Usuario Centrada */}
        <div className="profile-hero">
          <div className="user-avatar-large">
            <span>{user.nombre ? user.nombre.charAt(0).toUpperCase() : 'U'}</span>
          </div>
          <h3 className="user-name-large">{user.nombre}</h3>
          <span className="user-role-badge">{user.rol === 'cliente' ? 'Cliente VIP' : 'Staff'}</span>
        </div>

        {/* Stats Section */}
        <div className="profile-stats-modern">
          <div className="stat-modern-box">
            <span className="stat-modern-value">8</span>
            <span className="stat-modern-label">Citas</span>
          </div>
          <div className="stat-modern-divider"></div>
          <div className="stat-modern-box">
            <span className="stat-modern-value">120</span>
            <span className="stat-modern-label">Puntos</span>
          </div>
          <div className="stat-modern-divider"></div>
          <div className="stat-modern-box">
            <span className="stat-modern-value">4.9</span>
            <span className="stat-modern-label">Rating</span>
          </div>
        </div>

        {/* Menú de Opciones */}
        <div className="profile-menu">
          <div className="menu-group">
            <div 
              className="menu-item"
              onClick={() => navigate('/mis-citas')}
            >
              <div className="menu-item-icon"><CalendarIcon size={20} /></div>
              <div className="menu-item-content">
                <span className="menu-item-title">Mis Citas</span>
                <span className="menu-item-subtitle">Historial y próximas reservas</span>
              </div>
              <ChevronRight size={20} className="menu-chevron" />
            </div>
            
            <div className="menu-item">
              <div className="menu-item-icon"><User size={20} /></div>
              <div className="menu-item-content">
                <span className="menu-item-title">Datos Personales</span>
                <span className="menu-item-subtitle">{user.correo} • {user.telefono || 'Sin teléfono'}</span>
              </div>
              <ChevronRight size={20} className="menu-chevron" />
            </div>
          </div>
        </div>

        {/* Botón Cerrar Sesión */}
        <div className="profile-actions">
          <button 
            className="logout-button"
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              navigate('/login');
            }}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
}
