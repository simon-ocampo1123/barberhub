import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminBarbero.css";
import logo from "../../assets/images/logo.png";
import "../../Pages/Dashboard/Dashboard.css";
import ModalFormBarber from "./ModalFormBarber";

const AdminBarbero = () => {
  const [barberos, setBarberos] = useState([]); // Inicializar como array vacío
  const [user, setUser] = useState(null); // Estado para el usuario autenticado
  const [menuOpen, setMenuOpen] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [barberoEdit, setBarberoEdit] = useState(null);
  const [cargando, setCargando] = useState(true);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Obtener el usuario autenticado al cargar el componente
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData)); // Actualizar el estado con los datos del usuario
    }
  }, []);

  // Función para obtener los barberos
  const obtenerBarberos = async () => {
    try {
      const response = await axios.get("http://localhost:3001/api/barberos");
      if (Array.isArray(response.data)) {
        setBarberos(response.data);
      } else {
        setBarberos([response.data]); // Convertir en array si la API devuelve un solo objeto
      }
      console.log("Estado actualizado de barberos:", response.data);
    } catch (error) {
      console.error("Error al obtener los barberos:", error);
      setBarberos([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    obtenerBarberos();
  }, []);

  const eliminarBarbero = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este barbero?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/barberos/${id}`);
      setBarberos((prev) => prev.filter((barbero) => barbero.id !== id));
    } catch (error) {
      console.error("Error al eliminar barbero:", error);
    }
  };

  const abrirModalParaEditar = (barbero) => {
    setBarberoEdit(barbero);
    setMostrarModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null); // Limpiar el estado del usuario
    navigate("/login"); // Redirigir al login
  };

  if (cargando) {
    return <div>Cargando...</div>; // Mostrar un mensaje de carga
  }

  return (
    <div>
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <img src={logo} alt="Logo Barber Hub" className="logo-image" />
        </div>
        <ul className="nav-links">
          {user ? (
            <li className="user-menu-container" ref={menuRef}>
              <button className="user-profile-button" onClick={() => setMenuOpen(!menuOpen)}>
                {user.nombre} {/* Mostrar el nombre del usuario */}
              </button>
              {menuOpen && (
                <div className="user-dropdown-menu">
                  <button onClick={handleLogout} className="menu-option logout">
                    Cerrar Sesión
                  </button>
                </div>
              )}
            </li>
          ) : (
            <li>
              <a href="#login" className="login-btn">
                LOGIN/SIGN UP
              </a>
              <button className="back-button" onClick={() => navigate("/Dashboard")}>
                ← Volver 
              </button>
            </li>
          )}
        </ul>
      </nav>

      {/* Contenido */}
      <div className="admin-barbero-container">
        <h1>Gestión de Barberos</h1>
        <p className="subtitulo">Añade o elimina barberos</p>

        <button className="boton-volver" onClick={() => navigate(-1)}>
          Volver
        </button>

        {/* Tabla de Barberos */}
        <div className="tabla-container">
          <table className="tabla-barberos">
            <thead>
              <tr>
                <th>ID</th>
                <th>NOMBRE</th>
                <th>ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(barberos) && barberos.length > 0 ? (
                barberos.map((barbero, index) => (
                  <tr key={barbero?.id || index}>
                    <td>{barbero?.id}</td>
                    <td>{barbero?.nombre}</td>
                    <td>
                      <button className="boton-eliminar" onClick={() => eliminarBarbero(barbero?.id)}>
                        ELIMINAR
                      </button>
                      <button className="boton-actualizar" onClick={() => abrirModalParaEditar(barbero)}>
                        ACTUALIZAR
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", padding: "10px" }}>
                    No hay barberos disponibles
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <button className="boton-añadir" onClick={() => setMostrarModal(true)}>
          AÑADIR NUEVO BARBERO
        </button>

        {mostrarModal && (
          <ModalFormBarber
            onClose={() => setMostrarModal(false)}
            onBarberoGuardado={obtenerBarberos} // Pasar la función obtenerBarberos
            barberoEdit={barberoEdit} // Pasar el barbero que se está editando
          />
        )}
      </div>
    </div>
  );
};

export default AdminBarbero;