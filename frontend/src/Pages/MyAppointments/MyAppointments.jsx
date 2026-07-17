import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar as CalendarIcon, Clock, User, DollarSign, CheckCircle, Clock3 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import './MyAppointments.css';

export default function MyAppointments() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('proximas');
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCitas = async () => {
      try {
        const userData = localStorage.getItem('user');
        if (!userData) {
          navigate('/login');
          return;
        }
        
        const user = JSON.parse(userData);
        const response = await fetch(`http://localhost:3001/api/citas/usuario/${user.id}`);
        
        if (!response.ok) {
          throw new Error('Error al obtener las citas');
        }
        
        const data = await response.json();
        if (data.success) {
          setCitas(data.data);
        } else {
          throw new Error(data.message || 'Error desconocido');
        }
      } catch (err) {
        console.error(err);
        setError('No pudimos cargar tus citas en este momento. Por favor, intenta de nuevo más tarde.');
      } finally {
        setLoading(false);
      }
    };

    fetchCitas();
  }, [navigate]);

  // Filtrar citas según la pestaña activa (y fecha actual si quisieramos, pero usaremos el estado)
  // Asumimos: 'pendiente' y 'confirmada' son Próximas. 'completada' y 'cancelada' son Pasadas.
  const proximas = (citas || []).filter(cita => cita.estado === 'pendiente' || cita.estado === 'confirmada');
  const pasadas = (citas || []).filter(cita => cita.estado === 'completada' || cita.estado === 'cancelada');

  const citasAVisualizar = activeTab === 'proximas' ? proximas : pasadas;

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no definida';
    try {
      // Manejar formato 'YYYY-MM-DD' vs ISO
      const date = dateString.includes('T') ? parseISO(dateString) : new Date(dateString + 'T00:00:00');
      return format(date, "EEEE, d 'de' MMMM, yyyy", { locale: es });
    } catch {
      return dateString;
    }
  };

  const formatHora = (horaString) => {
    if (!horaString) return 'Hora no definida';
    try {
      const [horas, minutos] = horaString.split(':');
      const date = new Date();
      date.setHours(parseInt(horas), parseInt(minutos));
      return format(date, "h:mm a");
    } catch {
      return horaString;
    }
  };

  return (
    <div className="appointments-page-container">
      {/* Header Area */}
      <div className="appointments-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </button>
        <h2>Mis Citas</h2>
      </div>

      <div className="appointments-content">
        {/* Tabs */}
        <div className="tabs-container">
          <button 
            className={`tab-button ${activeTab === 'proximas' ? 'active' : ''}`}
            onClick={() => setActiveTab('proximas')}
          >
            Próximas
          </button>
          <button 
            className={`tab-button ${activeTab === 'pasadas' ? 'active' : ''}`}
            onClick={() => setActiveTab('pasadas')}
          >
            Completadas
          </button>
        </div>

        {/* Loading / Error States */}
        {loading && (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Cargando tus citas...</p>
          </div>
        )}

        {error && (
          <div className="error-state">
            <p>{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && citasAVisualizar.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon-container">
              <CalendarIcon size={48} className="empty-icon" />
            </div>
            <h3>No hay citas {activeTab === 'proximas' ? 'próximas' : 'completadas'}</h3>
            <p>
              {activeTab === 'proximas' 
                ? '¡Es un buen momento para un nuevo corte! Agenda tu próxima cita ahora.' 
                : 'Aún no tienes un historial de citas con nosotros.'}
            </p>
            {activeTab === 'proximas' && (
              <button className="book-now-button" onClick={() => navigate('/booking')}>
                Agendar Cita
              </button>
            )}
          </div>
        )}

        {/* Lista de Citas */}
        {!loading && !error && citasAVisualizar.length > 0 && (
          <div className="appointments-list">
            {citasAVisualizar.map((cita) => (
              <div key={cita.id} className="appointment-card">
                <div className="appointment-card-header">
                  <div className="service-info">
                    <h3 className="service-name">{cita.servicio_nombre || 'Servicio General'}</h3>
                    <span className={`status-badge status-${cita.estado || 'pendiente'}`}>
                      {cita.estado === 'pendiente' && <Clock3 size={14} />}
                      {cita.estado === 'completada' && <CheckCircle size={14} />}
                      {(cita.estado || 'pendiente').charAt(0).toUpperCase() + (cita.estado || 'pendiente').slice(1)}
                    </span>
                  </div>
                  <div className="service-price">
                    <DollarSign size={16} />
                    <span>{cita.servicio_precio || '0.00'}</span>
                  </div>
                </div>
                
                <div className="appointment-card-body">
                  <div className="detail-row">
                    <div className="detail-icon"><CalendarIcon size={16} /></div>
                    <span className="detail-text capitalize-first">{formatDate(cita.fecha)}</span>
                  </div>
                  
                  <div className="detail-row">
                    <div className="detail-icon"><Clock size={16} /></div>
                    <span className="detail-text">{formatHora(cita.hora)}</span>
                  </div>
                  
                  <div className="detail-row">
                    <div className="detail-icon"><User size={16} /></div>
                    <span className="detail-text">Barbero: <strong>{cita.barbero_nombre || 'Asignado en local'}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
