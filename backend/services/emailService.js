const nodemailer = require('nodemailer');

// Validación temprana de variables de entorno
if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
  console.warn('⚠️ ADVERTENCIA: Las variables EMAIL_USER y/o EMAIL_PASSWORD no están configuradas en .env. El envío de correos fallará.');
}

// Configuración del transporter (ajusta según tu proveedor de correo)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

const emailService = {
  // Enviar correo con código de verificación
  sendVerificationCode: async (email, code) => {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Código de verificación - Barber Hub',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #333; text-align: center;">Barber Hub</h2>
          <p style="font-size: 16px; line-height: 1.5;">Hola,</p>
          <p style="font-size: 16px; line-height: 1.5;">Has solicitado restablecer tu contraseña. Utiliza el siguiente código de verificación:</p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="font-size: 24px; font-weight: bold; letter-spacing: 8px; padding: 15px; background-color: #f5f5f5; border-radius: 5px; display: inline-block;">${code}</div>
          </div>
          <p style="font-size: 16px; line-height: 1.5;">Este código expirará en 15 minutos.</p>
          <p style="font-size: 16px; line-height: 1.5;">Si no solicitaste restablecer tu contraseña, puedes ignorar este correo.</p>
          <p style="font-size: 16px; line-height: 1.5; margin-top: 30px;">Saludos,<br>El equipo de Barber Hub</p>
        </div>
      `,
    };

    try {
      console.log('Configuración de transporte:', transporter); // Depuración
      console.log('Opciones de correo:', mailOptions); // Depuración
      const info = await transporter.sendMail(mailOptions);
      console.log('Correo enviado con éxito:', info.response); // Depuración
      return info;
    } catch (error) {
      console.error('Error al enviar el correo:', error); // Depuración
      throw error;
    }
  },
};

module.exports = emailService;