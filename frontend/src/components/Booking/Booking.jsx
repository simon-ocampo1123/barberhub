import { useState, useEffect } from "react"
import { format, addDays } from "date-fns"
import { es } from "date-fns/locale"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import './Booking.css';

export default function AppointmentForm() {
  // Estados para almacenar datos
  const [servicios, setServicios] = useState([])
  const [barberos, setBarberos] = useState([])
  const [horarios, setHorarios] = useState({ mañana: [], tarde: [] })

  // Estados para selecciones
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([])
  const [barberoSeleccionado, setBarberoSeleccionado] = useState(null)
  const [fechaSeleccionada, setFechaSeleccionada] = useState(new Date())
  const [horaSeleccionada, setHoraSeleccionada] = useState(null)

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
          console.log("Horarios recibidos:", data); // Verifica si el backend está enviando algo válido
          setHorarios(data);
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
  const confirmarCita = () => {
    if (!barberoSeleccionado || serviciosSeleccionados.length === 0 || !horaSeleccionada) {
      alert("Por favor completa todos los campos")
      return
    }

    // Aquí construirías el objeto de cita para enviar al backend
    const cita = {
      usuario_id: 1, // Esto vendría de la sesión del usuario
      barbero_id: barberoSeleccionado,
      servicio_id: serviciosSeleccionados,
      fecha: format(fechaSeleccionada, "yyyy-MM-dd"),
      hora: horaSeleccionada,
      estado: "pendiente",
    }

    console.log("Datos de la cita a enviar:", cita)
    alert("¡Cita agendada con éxito!")
  }

  // Generar días para el calendario
  const generarDias = () => {
    const dias = []
    for (let i = 0; i < 14; i++) {
      const fecha = addDays(new Date(), i)
      dias.push(fecha)
    }
    return dias
  }

  return (
    <div className="appointment-container">
      {/* Cabecera con botones de navegación */}
      <div className="appointment-header">
        <button className="nav-button">
          <ChevronLeft />
        </button>
        <button className="nav-button">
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
                <button className="calendar-nav-button">
                  <ChevronLeft />
                </button>
                <button className="calendar-nav-button">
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
                        {horario.hora}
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
                        {horario.hora}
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
    </div>
  )
}

