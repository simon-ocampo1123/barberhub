import { useState, useEffect } from "react"
import { format, addDays } from "date-fns"
import { es } from "date-fns/locale"
import { ChevronLeft, ChevronRight, X, CheckCircle2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import './Booking.css';

// Utilidad para formatear la hora (24h -> 12h AM/PM)
const formatHoraNormal = (hora24) => {
  if (!hora24) return '';
  const [horaStr, minStr] = hora24.split(':');
  const horaNum = parseInt(horaStr, 10);
  const ampm = horaNum >= 12 ? 'PM' : 'AM';
  const hora12 = horaNum % 12 || 12;
  return `${hora12}:${minStr} ${ampm}`;
};

export default function AppointmentForm() {
  const navigate = useNavigate()

  // Estados para almacenar datos
  const [servicios, setServicios] = useState([])
  const [barberos, setBarberos] = useState([])
  const [horarios, setHorarios] = useState({ mañana: [], tarde: [] })

  // Estados para selecciones
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([])
  const [barberoSeleccionado, setBarberoSeleccionado] = useState(null)
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date())
  const [calendarioInicio, setCalendarioInicio] = useState(new Date())
  const [horaSeleccionada, setHoraSeleccionada] = useState(null)
  const [showModal, setShowModal] = useState(false)

  // Obtener servicios y barberos al cargar el componente
  useEffect(() => {
    fetch("http://localhost:3001/api/getBarbers")
      .then((response) => response.json())
      .then((data) => setBarberos(data))
      .catch((error) => console.error("Error al obtener barberos:", error))

    fetch("http://localhost:3001/api/getServicios")
      .then((response) => response.json())
      .then((data) => setServicios(data))
      .catch((error) => console.error("Error al obtener servicios:", error))
  }, [])

  // Obtener horarios cuando se selecciona una fecha y un barbero
  useEffect(() => {
    if (fechaSeleccionada && barberoSeleccionado) {
      const fechaFormateada = format(fechaSeleccionada, "yyyy-MM-dd");

      fetch(`http://localhost:3001/api/getHorarios?fecha=${fechaFormateada}&barbero=${barberoSeleccionado}`)
        .then((response) => response.json())
        .then((data) => {
          const hoy = new Date();
          const esHoy = format(fechaSeleccionada, "yyyy-MM-dd") === format(hoy, "yyyy-MM-dd");
          const horaActual = hoy.getHours();
          const minutoActual = hoy.getMinutes();

          const procesarHorario = (arr) => arr.map(h => {
             if (esHoy) {
               const [hora, min] = h.hora.split(':').map(Number);
               // Si la hora ya pasó (con margen de gracia, ej: pasada exactitud)
               if (hora < horaActual || (hora === horaActual && min <= minutoActual)) {
                 return null; // Será filtrada
               }
             }
             return h;
          }).filter(Boolean);

          setHorarios({
            mañana: procesarHorario(data.mañana || []),
            tarde: procesarHorario(data.tarde || [])
          });
        })
        .catch((error) => console.error("Error al obtener horarios:", error));
    }
  }, [fechaSeleccionada, barberoSeleccionado]);


  // Función para alternar la selección de servicios
  const toggleServicio = (servicioId) => {
    if (serviciosSeleccionados.includes(servicioId)) {
      setServiciosSeleccionados(serviciosSeleccionados.filter((id) => id !== servicioId))
    } else {
      setServiciosSeleccionados([...serviciosSeleccionados, servicioId])
    }
  }

  // Función para confirmar cita
  const confirmarCita = async () => {
    if (!barberoSeleccionado || serviciosSeleccionados.length === 0 || !horaSeleccionada) {
      alert("Por favor completa todos los campos")
      return
    }

    const userData = localStorage.getItem('user');
    const usuario = userData ? JSON.parse(userData) : { id: 1 };

    // Aquí construirías el objeto de cita para enviar al backend
    const cita = {
      usuario_id: usuario.id, // Obtenido de la sesión
      barbero_id: barberoSeleccionado,
      servicio_id: serviciosSeleccionados,
      fecha: format(fechaSeleccionada, "yyyy-MM-dd"),
      hora: horaSeleccionada,
      estado: "pendiente",
    }

    try {
      const response = await fetch('http://localhost:3001/api/citas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cita),
      });

      if (response.ok) {
        setShowModal(true)
      } else {
        const errorData = await response.json();
        alert("Error al agendar: " + (errorData.message || "Inténtalo de nuevo"));
      }
    } catch (error) {
      console.error("Error al agendar cita:", error);
      alert("Error de conexión al intentar agendar la cita.");
    }
  }

  // Generar días para el calendario
  const generarDias = () => {
    const dias = []
    for (let i = 0; i < 14; i++) {
      const fecha = addDays(calendarioInicio, i)
      dias.push(fecha)
    }
    return dias
  }

  const avanzarCalendario = () => setCalendarioInicio(addDays(calendarioInicio, 7))
  const retrocederCalendario = () => {
    const nuevaFecha = addDays(calendarioInicio, -7)
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)
    setCalendarioInicio(nuevaFecha < hoy ? hoy : nuevaFecha)
  }

  return (
    <div className="appointment-container">
      {/* Cabecera con botones de navegación */}
      <div className="appointment-header">
        <button className="nav-button" onClick={() => navigate(-1)}>
          <ChevronLeft />
        </button>
        <button className="nav-button" onClick={() => navigate('/')}>
          <X />
        </button>
      </div>

      {/* Contenido principal */}
      <div className="appointment-content">
        {/* Columna 1: Selección de servicios */}
        <div className="appointment-column">
          <h2 className="column-title">Selecciona los servicios que desees</h2>
          <div className="services-grid">
            {servicios.map((servicio) => (
              <div
                key={servicio.id}
                className={`service-card ${serviciosSeleccionados.includes(servicio.id) ? "selected" : ""}`}
                onClick={() => toggleServicio(servicio.id)}
              >
                <div className="service-info">
                  <h3 className="service-name">{servicio.nombre}</h3>
                  <p className="service-details">
                    {servicio.duracion} min | ${servicio.precio}
                  </p>
                </div>
                <div className={`service-selector ${serviciosSeleccionados.includes(servicio.id) ? "selected" : ""}`}>
                  {serviciosSeleccionados.includes(servicio.id) && <div className="service-selector-inner"></div>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Columna 2: Selección de barbero */}
        <div className="appointment-column">
          <h2 className="column-title">Escoge tu barbero</h2>
          <div className="barbers-grid">
            {barberos.map((barbero) => (
              <div
                key={barbero.id}
                className={`barber-card ${barberoSeleccionado === barbero.id ? "selected" : ""}`}
                onClick={() => setBarberoSeleccionado(barbero.id)}
              >
                <div className="barber-image">
                  <img src={barbero.foto_perfil || "/placeholder.svg"} alt={`${barbero.nombre}`} />
                </div>
                <div className="barber-info">
                  <h3 className="barber-name">{barbero.nombre}</h3>
                  <p className="barber-role">Barbero</p>
                  <div className="barber-rating">
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Columna 3: Selección de fecha y hora */}
        <div className="appointment-column">
          <h2 className="column-title">Selecciona la fecha y horario</h2>

          {/* Calendario */}
          <div className="calendar-container">
            <div className="calendar-header">
              <h3 className="calendar-month">{format(fechaSeleccionada, "MMMM yyyy", { locale: es })}</h3>
              <div className="calendar-nav">
                <button className="calendar-nav-button" onClick={retrocederCalendario}>
                  <ChevronLeft />
                </button>
                <button className="calendar-nav-button" onClick={avanzarCalendario}>
                  <ChevronRight />
                </button>
              </div>
            </div>

            <div className="calendar-days">
              {["L", "M", "X", "J", "V", "S", "D"].map((dia, i) => (
                <div key={i} className="calendar-weekday">
                  {dia}
                </div>
              ))}

              {generarDias().map((fecha, i) => (
                <button
                  key={i}
                  className={`calendar-day ${format(fecha, "yyyy-MM-dd") === format(fechaSeleccionada, "yyyy-MM-dd") ? "selected" : ""}`}
                  onClick={() => setFechaSeleccionada(fecha)}
                >
                  {format(fecha, "d")}
                </button>
              ))}
            </div>
          </div>

          {/* Horarios disponibles */}
          <h3 className="time-slots-title">Horarios Disponibles</h3>

          {barberoSeleccionado ? (
            <>
              <div className="time-slots-section">
                <h4 className="time-slots-subtitle">Mañana</h4>
                <div className="time-slots-grid">
                  {horarios.mañana &&
                    horarios.mañana.map((horario, i) => (
                      <button
                        key={i}
                        disabled={!horario.disponible}
                        className={`time-slot ${horaSeleccionada === horario.hora ? "selected" : ""} ${!horario.disponible ? "disabled" : ""}`}
                        onClick={() => horario.disponible && setHoraSeleccionada(horario.hora)}
                      >
                        {formatHoraNormal(horario.hora)}
                      </button>
                    ))}
                </div>
              </div>

              <div className="time-slots-section">
                <h4 className="time-slots-subtitle">Tarde</h4>
                <div className="time-slots-grid">
                  {horarios.tarde &&
                    horarios.tarde.map((horario, i) => (
                      <button
                        key={i}
                        disabled={!horario.disponible}
                        className={`time-slot ${horaSeleccionada === horario.hora ? "selected" : ""} ${!horario.disponible ? "disabled" : ""}`}
                        onClick={() => horario.disponible && setHoraSeleccionada(horario.hora)}
                      >
                        {formatHoraNormal(horario.hora)}
                      </button>
                    ))}
                </div>
              </div>
            </>
          ) : (
            <p className="select-barber-message">Selecciona un barbero para ver los horarios disponibles</p>
          )}

          {/* Botón de confirmar */}
          <button
            className={`confirm-button ${!barberoSeleccionado || serviciosSeleccionados.length === 0 || !horaSeleccionada ? "disabled" : ""}`}
            disabled={!barberoSeleccionado || serviciosSeleccionados.length === 0 || !horaSeleccionada}
            onClick={confirmarCita}
          >
            Confirmar
          </button>
        </div>
      </div>

      {/* Modal de Éxito Moderno */}
      {showModal && (
        <div className="modal-overlay">
          <div className="barber-modal">
            <div className="modal-content">
              <div className="modal-icon">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="modal-title">¡Cita Agendada!</h2>
              <p className="modal-message">Tu lugar ha sido reservado correctamente.</p>

              <div className="modal-details">
                <p><strong>Fecha:</strong> <span>{format(fechaSeleccionada, "dd 'de' MMMM", { locale: es })}</span></p>
                <p><strong>Hora:</strong> <span>{horaSeleccionada}</span></p>
              </div>

              <button
                className="modal-button"
                onClick={() => {
                  setShowModal(false)
                  navigate('/')
                }}
              >
                Volver al inicio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

