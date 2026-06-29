const API_URL = 'http://localhost:3001/api';

// Función genérica para manejar errores
const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Ocurrió un error');
  }
  return data;
};

// Servicios de autenticación
export const authService = {
  // Registro de usuario
  register: async (userData) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    return handleResponse(response);
  },

  // Login de usuario
  login: async (credentials) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });
    return handleResponse(response);
  },
};

// Servicios de recuperación de contraseña
export const passwordService = {
  // Solicitar código de recuperación
  requestReset: async (email) => {
    const response = await fetch(`${API_URL}/password/request-reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });
    return handleResponse(response);
  },

  // Verificar código
  verifyCode: async (email, code) => {
    const response = await fetch(`${API_URL}/password/verify-code`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, code }),
    });
    return handleResponse(response);
  },

  // Restablecer contraseña
  resetPassword: async (email, code, newPassword) => {
    const response = await fetch(`${API_URL}/password/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, code, newPassword }),
    });
    return handleResponse(response);
  },
};