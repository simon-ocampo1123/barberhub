import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { passwordService } from '../../services/api';
import './ForgotPassword.css';

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await passwordService.requestReset(email);
      setStep(2);
    } catch (error) {
      setError(error.message || 'Error al enviar el código. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const code = verificationCode.join('');
    
    if (code.length !== 6) {
      setError('Por favor, ingresa el código completo de 6 dígitos');
      setLoading(false);
      return;
    }
    
    try {
      await passwordService.verifyCode(email, code);
      setStep(3);
    } catch (error) {
      setError(error.message || 'Código inválido. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    
    setLoading(true);
    const code = verificationCode.join('');
    
    try {
      await passwordService.resetPassword(email, code, newPassword);
      setShowModal(true);
    } catch (error) {
      setError(error.message || 'Error al actualizar la contraseña. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    setLoading(true);
    
    try {
      await passwordService.requestReset(email);
      setVerificationCode(['', '', '', '', '', '']);
      alert('Se ha enviado un nuevo código a tu correo');
    } catch (error) {
      setError(error.message || 'Error al reenviar el código. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    
    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);
    
    if (value && index < 5) {
      const nextInput = document.querySelector(`input[name=code-${index + 1}]`);
      if (nextInput) nextInput.focus();
    }
    else if (!value && index > 0) {
      const prevInput = document.querySelector(`input[name=code-${index - 1}]`);
      if (prevInput) prevInput.focus();
    }
  };

  return (
    <div className="forgot-password-container">
      <button 
        className="back-button"
        onClick={() => navigate('/')}
      >
        ← Volver al inicio
      </button>
      <div className="forgot-password-card">
        {step === 1 && (
          <>
            <h2>Recuperar contraseña</h2>
            <p className="instruction-text">
              Ingresa tu correo electrónico y te enviaremos un código de verificación para recuperar tu contraseña.
            </p>
            <form onSubmit={handleEmailSubmit}>
              <div className="input-group">
                <span className="input-icon">📧</span>
                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              {error && <p className="error-message">{error}</p>}
              <button 
                type="submit" 
                className="submit-button"
                disabled={loading}
              >
                {loading ? 'Enviando...' : 'Enviar código'}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <h2>Verificar código</h2>
            <p className="instruction-text">
              Ingresa el código de 6 dígitos que enviamos a {email}
            </p>
            <form onSubmit={handleCodeSubmit}>
              <div className="verification-code-group">
                {verificationCode.map((digit, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    name={`code-${index}`}
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    required
                  />
                ))}
              </div>
              {error && <p className="error-message">{error}</p>}
              <button 
                type="submit" 
                className="submit-button"
                disabled={loading}
              >
                {loading ? 'Verificando...' : 'Verificar código'}
              </button>
            </form>
            <button 
              className="resend-button"
              onClick={handleResendCode}
              disabled={loading}
            >
              {loading ? 'Enviando...' : 'Reenviar código'}
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <h2>Nueva contraseña</h2>
            <p className="instruction-text">
              Crea una nueva contraseña segura para tu cuenta.
            </p>
            <form onSubmit={handlePasswordSubmit}>
              <div className="input-group">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  placeholder="Nueva contraseña"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength="6"
                />
              </div>
              <div className="input-group">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  placeholder="Confirmar contraseña"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength="6"
                />
              </div>
              {error && <p className="error-message">{error}</p>}
              <p className="password-requirements">
                La contraseña debe tener al menos 6 caracteres
              </p>
              <button 
                type="submit" 
                className="submit-button"
                disabled={loading}
              >
                {loading ? 'Actualizando...' : 'Actualizar contraseña'}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Modal de Éxito */}
      {showModal && (
        <div className="forgot-modal-overlay">
          <div className="forgot-modal">
            <div className="forgot-modal-content">
              <div className="forgot-modal-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 className="forgot-modal-title">¡Éxito!</h2>
              <p className="forgot-modal-message">¡Contraseña actualizada exitosamente!</p>
              <button 
                className="forgot-modal-button"
                onClick={() => navigate('/login')}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}