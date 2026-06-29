const db = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  // Crear un nuevo usuario
  create: async (userData) => {
    const { nombre, telefono, correo, contraseña, rol = 'cliente' } = userData;

    // Encriptar la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(contraseña, salt);

    const query = `
      INSERT INTO usuarios (nombre, telefono, correo, contraseña, rol)
      VALUES (?, ?, ?, ?, ?)
    `;

    try {
      const result = await db.query(query, [nombre, telefono, correo, hashedPassword, rol]);
      return result.insertId; // Devuelve el ID del usuario creado
    } catch (error) {
      throw error;
    }
  },

  // Buscar usuario por correo
  findByEmail: async (email) => {
    const query = 'SELECT * FROM usuarios WHERE correo = ?';
    try {
      const rows = await db.query(query, [email]);
      return rows[0]; // Devuelve el primer usuario encontrado
    } catch (error) {
      throw error;
    }
  },

  // Buscar usuario por ID
  findById: async (id) => {
    const query = 'SELECT id, nombre, telefono, correo, rol, fecha_creacion FROM usuarios WHERE id = ?';
    try {
      const rows = await db.query(query, [id]);
      return rows[0]; // Devuelve el primer usuario encontrado
    } catch (error) {
      throw error;
    }
  },

  // Verificar credenciales
  verifyCredentials: async (email, password) => {
    try {
      const user = await User.findByEmail(email);
      if (!user) {
        return null; // Usuario no encontrado
      }

      const isMatch = await bcrypt.compare(password, user.contraseña);
      if (!isMatch) {
        return null; // Contraseña incorrecta
      }

      // No devolver la contraseña
      const { contraseña: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  },

  // Actualizar contraseña
  updatePassword: async (userId, newPassword) => {
    const query = 'UPDATE usuarios SET contraseña = ? WHERE id = ?';
    try {
      await db.query(query, [newPassword, userId]);
      return true; // Contraseña actualizada correctamente
    } catch (error) {
      throw error;
    }
  },

  // Actualizar perfil de usuario
  updateProfile: async (userId, userData) => {
    const { nombre, telefono } = userData;
    const query = 'UPDATE usuarios SET nombre = ?, telefono = ? WHERE id = ?';

    try {
      await db.query(query, [nombre, telefono, userId]);
      return true; // Perfil actualizado correctamente
    } catch (error) {
      throw error;
    }
  },
};

module.exports = User;