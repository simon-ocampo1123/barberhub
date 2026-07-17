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
          <ChevronLeft /> Volver
        </button>
        <h2>Mi Perfil</h2>
      </div>

      <div className="profile-content">
        {/* Card Principal de Info */}
        <div className="profile-card user-info-card">
          <div className="user-avatar">
            <span>{user.nombre ? user.nombre.charAt(0).toUpperCase() : 'U'}</span>
          </div>
          <div className="user-details">
            <h3 className="user-name">{user.nombre}</h3>
            <span className="user-role">{user.rol === 'cliente' ? 'Cliente VIP' : 'Miembro del Equipo'}</span>
          </div>
        </div>

        {/* Stats Section (Inspirado en el diseño solicitado) */}
        <div className="profile-stats">
          <div className="stat-box">
            <div className="stat-value">8</div>
            <div className="stat-label">Visitas</div>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-box">
            <div className="stat-value">120</div>
            <div className="stat-label">Puntos</div>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-box">
            <div className="stat-value">4.9</div>
            <div className="stat-label">Rating</div>
          </div>
        </div>

        {/* Sección de Accesos Rápidos */}
        <div className="profile-card links-card">
          <div 
            className="profile-link-item"
            onClick={() => navigate('/mis-citas')}
          >
            <div className="link-item-left">
              <div className="info-icon"><CalendarIcon size={20} /></div>
              <span className="link-text">Mis Citas</span>
            </div>
            <ChevronRight size={20} className="link-chevron" />
          </div>
        </div>

        {/* Datos Personales */}
        <div className="profile-card section-card">
          <h4 className="section-title">Información Personal</h4>
          
          <div className="info-row">
            <div className="info-icon"><User size={20} /></div>
            <div className="info-text">
              <span className="info-label">Nombre Completo</span>
              <span className="info-value">{user.nombre}</span>
            </div>
          </div>

          <div className="info-row">
            <div className="info-icon"><Mail size={20} /></div>
            <div className="info-text">
              <span className="info-label">Correo Electrónico</span>
              <span className="info-value">{user.correo}</span>
            </div>
          </div>

          <div className="info-row">
            <div className="info-icon"><Phone size={20} /></div>
            <div className="info-text">
              <span className="info-label">Teléfono</span>
              <span className="info-value">{user.telefono || 'No registrado'}</span>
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
