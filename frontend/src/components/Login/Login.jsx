import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/api'; // Asegúrate de que la ruta sea correcta
import './Login.css';

export default function Login() {
  const [credentials, setCredentials] = useState({
    correo: '',
    contraseña: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({
      ...credentials,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!credentials.correo || !credentials.contraseña) {
      setError('Por favor, completa todos los campos');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Enviar credenciales al backend
      const response = await authService.login(credentials);
      
      // Guardar token y datos de usuario en localStorage
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Redirigir según el rol ((se puede borrar))
      if (response.user.rol === 'administrador' || response.user.rol === 'barbero') {
        navigate('/'); // Administradores y barberos van al dashboard
      } else {
        navigate('/'); // Usuarios normales van a la página de inicio
      }
      
    } catch (error) {
      setError(error.message || 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <button 
        className="back-button"
        onClick={() => navigate('/')}
      >
        ← Volver al inicio
      </button>
      <div className="login-card">
        <h2>Iniciar sesión</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <span className="input-icon">👤</span>
            <input
              type="email"
              name="correo"
              placeholder="Correo electrónico"
              value={credentials.correo}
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
              value={credentials.contraseña}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="options">
            <label>
              <input type="checkbox" /> Recordar
            </label>
            <Link to="/forgot-password" className="forgot-password">¿Olvidaste tu contraseña?</Link>
          </div>

          <button 
            type="submit" 
            className="login-button"
            disabled={loading}
          >
            {loading ? 'Procesando...' : 'Ingresar'}
          </button>
        </form>
        <p className="register-link">
          No tienes una cuenta? <Link to="/register">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
}