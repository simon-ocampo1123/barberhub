import { useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import './Home.css';
import logo from '../../assets/images/logo.png'; 


import instagram from '../../assets/images/instagram.png'; 
import facebook from '../../assets/images/facebook.png'; 
import twitter from '../../assets/images/twitter.png'; 
import tiktok from '../../assets/images/tiktok.png'; 

function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [barberos, setBarberos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const menuRef = useRef(null);

  useEffect(() => {
    // Cargar datos del usuario desde localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }

    // Configurar el desplazamiento suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const section = document.querySelector(targetId);
        if (section) {
          section.scrollIntoView({ behavior: 'smooth' });
        } else {
          console.error(`No se encontró el elemento con ID: ${targetId}`);
        }
      });
    });

    // Cerrar el menú cuando se hace clic fuera de él
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    fetch("http://localhost:3001/api/getBarbers")
    .then((response) => response.json())
    .then((data) => setBarberos(data))
    .catch((error) => console.error("Error al obtener barberos:", error));

    fetch("http://localhost:3001/api/getServicios")
    .then((response) => response.json())
    .then((data) => setServicios(data))
    .catch((error) => console.error("Error al obtener servicios:", error));

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);

  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToServices = () => {
    const servicesSection = document.querySelector('#servicios');
    servicesSection.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToPrices = () => {
    const pricesSection = document.querySelector('#precios');
    pricesSection.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToAbout = () => {
    const aboutSection = document.querySelector('#nosotros');
    aboutSection.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToBarbers = () => {
    const barbersSection = document.querySelector('#barberos');
    barbersSection.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToFooter = () => {
    const footerSection = document.querySelector('#contacto');
    footerSection.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <img 
            src={logo || "/placeholder.svg"}  
            alt="Logo Barber Hub" 
            className="logo-image"
          />
        </div>
        <ul className="nav-links">
          <li><a href="#inicio">INICIO</a></li>
          <li><a href="#precios">SERVICIOS</a></li>
          <li><a href="#contacto">CONTACTO</a></li>
          <li><a href="#nosotros">NOSOTROS</a></li>
          {user ? (
            <li className="user-menu-container" ref={menuRef}>
              <button 
                className="user-profile-button"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <svg className="user-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                <span>{user.rol === 'administrador' ? 'Administrador' : user.nombre}</span>
                <svg 
                  className={`arrow-icon ${menuOpen ? 'up' : 'down'}`} 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <polyline points={menuOpen ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}></polyline>
                </svg>
              </button>
              
              {menuOpen && (
                <div className="user-dropdown-menu">
                  <div className="user-stats">
                    <div className="stat">
                      <span className="stat-value">8</span>
                      <span className="stat-label">Visitas</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">120</span>
                      <span className="stat-label">Puntos</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">4.9</span>
                      <span className="stat-label">Rating</span>
                    </div>
                  </div>
                  
                  <div className="menu-options">
                    {/* Opción común: Mi Perfil */}
                    <button onClick={() => navigate('/profile')} className="menu-option">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      <span>Mi Perfil</span>
                    </button>

                    {/* Si es administrador, mostrar solo "Ir al Panel" */}
                    {user.rol === 'administrador' ? (
                      <>
                       <button onClick={() => navigate('/Dashboard')} className="menu-option">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 10h18M5 6h14M4 14h16M6 18h12"></path>
                          </svg>
                          <span>Ir al Panel</span>
                        </button>
                      </>
                    ) : (
                      <>
                        {/* Si NO es administrador, mostrar las opciones de citas y notificaciones */}
                        <button onClick={() => navigate('/appointments')} className="menu-option">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                          <span>Mis Citas</span>
                        </button>

                        <button onClick={() => navigate('/notifications')} className="menu-option">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                          </svg>
                          <span>Notificaciones</span>
                        </button>
                      </>
                    )}

                    {/* Opción común: Cerrar Sesión */}
                    <button onClick={handleLogout} className="menu-option logout">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                        <polyline points="16 17 21 12 16 7"></polyline>
                        <line x1="21" y1="12" x2="9" y2="12"></line>
                      </svg>
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>

                </div>
              )}
            </li>
          ) : (
            <li>
              <a 
                href="#login" 
                className="login-btn" 
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/login');
                }}
              >
                LOGIN/SIGN UP
              </a>
            </li>
          )}
        </ul>
      </nav>

      {/* Sección Hero */}
      <section id="inicio" className="hero">
        <div className="hero-content">
          <h1>Bienvenidos a Barber Hub</h1>
          <p>Cortes perfectos, afeitados impecables y atención de expertos. Reserva tu cita y eleva tu estilo.</p>
          <button 
            className="cta-button"
            onClick={() => navigate(user ? '/booking' : '/register')}
          >
            Agendar cita
          </button>
        </div>

        {/* Flecha hacia abajo (específica para hero) */}
        <div className="scroll-indicator hero-down" onClick={scrollToServices}>
          <span className="arrow-down"></span>
        </div>
      </section>

      {/* Sección Servicios */}
      <section id="servicios" className="services">
        <div className="scroll-indicator up" onClick={scrollToTop}>
          <span className="arrow-up"></span> {/* Flecha blanca */}
        </div>

        <div className="services-content">
          <h2>Nuestros servicios</h2>

          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M7 8a5 5 0 1 0 0-10A5 5 0 0 0 7 8z"/>
                  <path d="M7 3v10M4 8h6M15 8a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"/>
                  <path d="M15 3v10M12 8h6"/>
                </svg>
              </div>
              <h3>Cabello</h3>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3l18 18M9 9l-6 6M15 15l6 6M3 21l18-18"/>
                </svg>
              </div>
              <h3>Barba</h3>
            </div>

            <div className="service-card">
              <div className="service-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <path d="M12 3v18M3 12h18"/>
                </svg>
              </div>
              <h3>Limpieza</h3>
            </div>
          </div>
        </div>

        <div className="scroll-indicator down" onClick={scrollToPrices}>
          <span className="arrow-down"></span> {/* Flecha blanca */}
        </div>
      </section>

      {/* Sección Precios */}
      <section id="precios" className="prices">
        <div className="scroll-indicator up" onClick={scrollToServices}>
          <span className="arrow-up black"></span> {/* Flecha negra */}
        </div>

        <div className="prices-content">
          <h2>Todos los servicios</h2>
          <div className="prices-grid">
            {servicios.map((servicio) => (
              <div className="price-card" key={servicio.id}>
                <h3>{servicio.nombre}</h3>
                <p>{servicio.descripcion || 'Descripción no disponible'}</p>
                <div className="price-details">
                  <span className="duration">
                    <i className="time-icon"></i>
                    {servicio.duracion} min
                  </span>
                  <span className="price">${servicio.precio.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          <button 
            className="reserve-button"
            onClick={() => navigate(user ? '/appointments' : '/login')}
          >
            Quiero reservar
          </button>
        </div>

        <div className="scroll-indicator down" onClick={scrollToAbout}>
          <span className="arrow-down black"></span> {/* Flecha negra */}
        </div>
      </section>

      {/* Sección Nosotros */}
      <section id="nosotros" className="about">
        <div className="scroll-indicator up" onClick={scrollToPrices}>
          <span className="arrow-up"></span> {/* Flecha blanca */}
        </div>

        <div className="about-content">
          <h2>Quienes somos</h2>
          
          <div className="about-text">
            <p>
              En Barber Hub, somos más que una barbería tradicional - somos un espacio donde el arte del 
              barbering se encuentra con el estilo contemporáneo. Fundada en 2024, nuestra barbería se ha 
              convertido en un referente en el cuidado personal masculino, combinando técnicas tradicionales con 
              las últimas tendencias.
            </p>
            
            <p>
              Contamos con un equipo de maestros barberos altamente capacitados y apasionados por su trabajo
            </p>

            <div className="business-hours">
              <h3>Horario de Atención</h3>
              <p>Lunes a Viernes: 9:00 AM - 8:00 PM</p>
              <p>Sábados: 9:00 AM - 6:00 PM</p>
              <p>Domingos: Cerrado</p>
            </div>
          </div>
        </div>

        <div className="scroll-indicator down" onClick={scrollToBarbers}>
          <span className="arrow-down black"></span> {/* Flecha negra */}
        </div>
      </section>

      

      {/* Sección Barberos */}
      <section id="barberos" className="barbers">
        <div className="scroll-indicator up" onClick={scrollToAbout}>
          <span className="arrow-up black"></span> {/* Flecha negra */}
        </div>

        <div className="barbers-content">
          <h2>Nuestros Barberos</h2>

          <div className="barbers-grid">
          {barberos.length > 0 ? (
            barberos.map((barbero) => (
              <div className="barber-card" key={barbero.id}>
                <img
                  src={barbero.foto_perfil || "/placeholder.svg"}
                  alt={barbero.nombre}
                  className="barber-image"
                />
                <h3>{barbero.nombre}</h3>
              </div>
            ))
          ) : (
            <p>No hay barberos disponibles.</p>
          )}
        </div>
        </div>
          {/*secion donde mostrar los barbero*/}
        <div className="scroll-indicator down" onClick={scrollToFooter}>
          <span className="arrow-down black"></span> {/* Flecha negra */}
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="footer">
        <div className="scroll-indicator up" onClick={scrollToBarbers}>
          <span className="arrow-up"></span> {/* Flecha blanca */}
        </div>

        <div className="footer-content">
          <div className="footer-info">
            <div className="contact-section">
              <h3>Contacto:</h3>
              <div className="contact-item">
                <span className="contact-icon">📞</span>
                <a href="tel:+573215467890">(321) 546-7890</a>
              </div>
              <div className="contact-item">
                <span className="contact-icon">✉️</span>
                <a href="mailto:info@barberhub.com">info@barberhub.com</a>
              </div>
            </div>

            <div className="location-section">
              <h3>Sede:</h3>
              <div className="contact-item">
                <span className="contact-icon">📍</span>
                <span>Sede Barber Hub Medellín</span>
              </div>
              <div className="contact-item">
                <span className="contact-icon">🕒</span>
                <span>Lun - Sab 9am a 8pm</span>
              </div>
            </div>
          </div>

          <div className="social-links">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <img src={instagram || "/placeholder.svg"} alt="Instagram" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <img src={facebook || "/placeholder.svg"} alt="Facebook" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <img src={twitter || "/placeholder.svg"} alt="Twitter" />
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer">
              <img src={tiktok || "/placeholder.svg"} alt="TikTok" />
            </a>
          </div>

          <div className="footer-bottom">
            <p>© 2024, Barber Hub Design by Lions Company</p>
            <div className="footer-links">
              <a href="/politica-privacidad">Política y protección de datos personales</a>
              <span className="separator">|</span>
              <a href="/terminos">Términos de servicio</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;