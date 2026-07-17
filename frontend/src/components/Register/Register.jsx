import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/api'; // Asegúrate de que la ruta sea correcta
import './Register.css';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    correo: '',
    contraseña: '',
    confirmarContraseña: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.contraseña !== formData.confirmarContraseña) {
      setError('Las contraseñas no coinciden');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      // Enviar datos al backend
      await authService.register({
        nombre: formData.nombre,
        telefono: formData.telefono,
        correo: formData.correo,
        contraseña: formData.contraseña
      });
      
      // Registro exitoso, mostrar modal
      setShowModal(true);
      
    } catch (error) {
      setError(error.message || 'Error al registrar usuario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <button 
        className="back-button"
        onClick={() => navigate('/')}
      >
        ← Volver al inicio
      </button>
      <div className="register-card">
        <h2>Registrarme</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <span className="input-icon">👤</span>
            <input 
              type="text" 
              name="nombre"
              placeholder="Nombre completo"
              value={formData.nombre}
              onChange={handleChange}
              required 
            />
          </div>
          
          <div className="input-group">
            <span className="input-icon">📱</span>
            <input 
              type="tel" 
              name="telefono"
              placeholder="Número telefónico"
              value={formData.telefono}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="input-group">
            <span className="input-icon">📧</span>
            <input 
              type="email" 
              name="correo"
              placeholder="Correo electrónico"
              value={formData.correo}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="input-group">
            <span className="input-icon">🔒</span>
            <input 
              type="password" 
              name="contraseña"
              placeholder="Contraseña"
              value={formData.contraseña}
              onChange={handleChange}
              required 
            />
          </div>

          <div className="input-group">
            <span className="input-icon">🔑</span>
            <input 
              type="password" 
              name="confirmarContraseña"
              placeholder="Confirmar contraseña"
              value={formData.confirmarContraseña}
              onChange={handleChange}
              required 
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button 
            type="submit" 
            className="register-button"
            disabled={loading}
          >
            {loading ? 'Procesando...' : 'Registrarme'}
          </button>
        </form>
        <p className="login-link">
          ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link>
        </p>
      </div>

      {/* Modal de Registro Exitoso */}
      {showModal && (
        <div className="register-modal-overlay">
          <div className="register-modal">
            <div className="register-modal-content">
              <div className="register-modal-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="register-modal-title">¡Registro Exitoso!</h2>
              <p className="register-modal-message">Tu cuenta ha sido creada correctamente. Ya puedes iniciar sesión en Barber Hub.</p>
              
              <button 
                className="register-modal-button"
                onClick={() => navigate('/login')}
              >
                Ir a Iniciar Sesión
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}