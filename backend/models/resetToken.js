const db = require('../config/db');

const ResetToken = {
  // Crear un nuevo token de restablecimiento
  create: async (userId, email, token, expiresAt) => {
    const query = `
      INSERT INTO reset_tokens (user_id, email, token, expires_at)
      VALUES (?, ?, ?, ?)
    `;
    
    try {
      const result = await db.query(query, [userId, email, token, expiresAt]);
      return result.insertId; // Devuelve el ID del token creado
    } catch (error) {
      console.error('Error al crear el token:', error);
      throw error;
    }
  },
  
  // Verificar si un token es válido
  verify: async (email, token) => {
    const query = `
      SELECT * FROM reset_tokens 
      WHERE email = ? AND token = ? AND expires_at > NOW() AND used = 0
    `;
    
    try {
      const rows = await db.query(query, [email, token]);
      return rows[0]; // Devuelve el primer token válido
    } catch (error) {
      console.error('Error al verificar el token:', error);
      throw error;
    }
  },
  
  // Marcar un token como usado
  markAsUsed: async (id) => {
    const query = `
      UPDATE reset_tokens SET used = 1 WHERE id = ?
    `;
    
    try {
      await db.query(query, [id]);
      return true;
    } catch (error) {
      console.error('Error al marcar el token como usado:', error);
      throw error;
    }
  },
  
  // Eliminar tokens expirados
  deleteExpired: async () => {
    const query = `
      DELETE FROM reset_tokens WHERE expires_at < NOW()
    `;
    
    try {
      await db.query(query);
      return true;
    } catch (error) {
      console.error('Error al eliminar tokens expirados:', error);
      throw error;
    }
  }
};

module.exports = ResetToken;