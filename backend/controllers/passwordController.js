const bcrypt = require('bcryptjs'); // Importar bcrypt
const ResetToken = require('../models/resetToken');
const User = require('../models/user');
const emailService = require('../services/emailService');

const passwordController = {
  // Solicitar código de recuperación
  requestReset: async (req, res) => {
    try {
      const { email } = req.body;

      // Verificar si el usuario existe
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(404).json({ message: 'No existe una cuenta con este correo electrónico' });
      }

      // Generar código de verificación (6 dígitos)
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Calcular fecha de expiración (15 minutos)
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);

      // Guardar el token en la base de datos
      await ResetToken.create(user.id, email, verificationCode, expiresAt);

      // Enviar correo con el código
      await emailService.sendVerificationCode(email, verificationCode);

      // Eliminar tokens expirados
      await ResetToken.deleteExpired();

      res.status(200).json({ message: 'Se ha enviado un código de verificación a tu correo electrónico' });
    } catch (error) {
      console.error('Error al solicitar restablecimiento de contraseña:', error);
      res.status(500).json({ message: 'Error al procesar la solicitud', error: error.message });
    }
  },

  // Verificar código
  verifyCode: async (req, res) => {
    try {
      const { email, code } = req.body;

      // Verificar si el código es válido
      const token = await ResetToken.verify(email, code);
      if (!token) {
        return res.status(400).json({ message: 'Código inválido o expirado' });
      }

      res.status(200).json({ message: 'Código verificado correctamente', valid: true });
    } catch (error) {
      console.error('Error al verificar código:', error);
      res.status(500).json({ message: 'Error al procesar la solicitud', error: error.message });
    }
  },

  // Restablecer contraseña
  resetPassword: async (req, res) => {
    try {
      const { email, code, newPassword } = req.body;

      // Verificar si el código es válido
      const token = await ResetToken.verify(email, code);
      if (!token) {
        return res.status(400).json({ message: 'Código inválido o expirado' });
      }

      // Buscar al usuario
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }

      // Encriptar la nueva contraseña
      const salt = await bcrypt.genSalt(10); // Usar bcrypt
      const hashedPassword = await bcrypt.hash(newPassword, salt); // Usar bcrypt

      // Actualizar la contraseña del usuario
      await User.updatePassword(user.id, hashedPassword);

      // Marcar el token como usado
      await ResetToken.markAsUsed(token.id);

      res.status(200).json({ message: 'Contraseña actualizada correctamente' });
    } catch (error) {
      console.error('Error al restablecer contraseña:', error);
      res.status(500).json({ message: 'Error al procesar la solicitud', error: error.message });
    }
  },
};

module.exports = passwordController;