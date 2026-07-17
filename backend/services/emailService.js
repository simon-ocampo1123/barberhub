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
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 30px; background-color: #0B0F19; color: #F8FAFC; border-radius: 12px; border: 1px solid #1E293B;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h2 style="color: #D4AF37; font-size: 26px; margin: 0; text-transform: uppercase; letter-spacing: 3px; font-weight: 700;">Barber Hub</h2>
            <div style="height: 2px; width: 60px; background-color: #D4AF37; margin: 15px auto 0;"></div>
          </div>
          <p style="font-size: 16px; line-height: 1.6; color: #E2E8F0;">Hola,</p>
          <p style="font-size: 16px; line-height: 1.6; color: #E2E8F0;">Has solicitado restablecer tu contraseña. Utiliza el siguiente código de verificación:</p>
          <div style="text-align: center; margin: 40px 0;">
            <div style="font-size: 32px; font-weight: bold; letter-spacing: 12px; padding: 20px 20px 20px 32px; background-color: #151A28; color: #D4AF37; border: 1px solid rgba(212, 175, 55, 0.5); border-radius: 8px; display: inline-block; box-shadow: 0 4px 20px rgba(212, 175, 55, 0.15);">${code}</div>
          </div>
          <p style="font-size: 15px; line-height: 1.6; color: #94A3B8;">Este código expirará en 15 minutos.</p>
          <p style="font-size: 15px; line-height: 1.6; color: #94A3B8;">Si no solicitaste restablecer tu contraseña, puedes ignorar este correo de forma segura.</p>
          <hr style="border: none; border-top: 1px solid #1E293B; margin: 30px 0;">
          <p style="font-size: 14px; line-height: 1.6; color: #94A3B8; text-align: center;">Saludos cordiales,<br><strong style="color: #F8FAFC;">El equipo de Barber Hub</strong></p>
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

  // Enviar recordatorio de cita
  sendAppointmentReminder: async (email, nombreCliente, nombreBarbero, servicio, fecha, hora) => {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Recordatorio de tu cita - Barber Hub',
      html: `
        <div style="font-family: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0B0F19; color: #F8FAFC;">
          
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #D4AF37; font-size: 28px; margin: 0; text-transform: uppercase; letter-spacing: 4px; font-weight: 800;">Barber Hub</h1>
            <div style="height: 3px; width: 50px; background: linear-gradient(90deg, transparent, #D4AF37, transparent); margin: 15px auto 0;"></div>
          </div>

          <div style="background-color: #151A28; border-radius: 16px; padding: 40px 30px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.05); text-align: center;">
            <div style="width: 60px; height: 60px; background-color: rgba(212, 175, 55, 0.1); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
              <span style="font-size: 30px;">⏳</span>
            </div>
            
            <h2 style="color: #F8FAFC; font-size: 22px; margin-top: 0; margin-bottom: 10px; font-weight: 600;">¡Tu cita ya casi comienza!</h2>
            <p style="font-size: 16px; line-height: 1.5; color: #94A3B8; margin-bottom: 30px;">
              Hola <strong style="color: #D4AF37;">${nombreCliente}</strong>, te esperamos en 1 hora.
            </p>

            <div style="background-color: #0B0F19; border-radius: 12px; padding: 25px; text-align: left; border: 1px solid rgba(212, 175, 55, 0.2);">
              <h3 style="color: #D4AF37; margin-top: 0; margin-bottom: 20px; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; font-weight: 700; text-align: center;">Detalles de tu cita</h3>
              
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 12px 0; color: #94A3B8; font-size: 15px; width: 40%;">Servicio</td>
                  <td style="padding: 12px 0; color: #F8FAFC; font-size: 16px; font-weight: 600; text-align: right;">${servicio}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; color: #94A3B8; font-size: 15px; border-top: 1px solid rgba(255,255,255,0.05);">Barbero</td>
                  <td style="padding: 12px 0; color: #F8FAFC; font-size: 16px; font-weight: 600; text-align: right; border-top: 1px solid rgba(255,255,255,0.05);">${nombreBarbero}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; color: #94A3B8; font-size: 15px; border-top: 1px solid rgba(255,255,255,0.05);">Fecha</td>
                  <td style="padding: 12px 0; color: #F8FAFC; font-size: 16px; font-weight: 600; text-align: right; border-top: 1px solid rgba(255,255,255,0.05);">${fecha}</td>
                </tr>
                <tr>
                  <td style="padding: 12px 0; color: #94A3B8; font-size: 15px; border-top: 1px solid rgba(255,255,255,0.05);">Hora</td>
                  <td style="padding: 12px 0; color: #D4AF37; font-size: 18px; font-weight: 700; text-align: right; border-top: 1px solid rgba(255,255,255,0.05);">${hora}</td>
                </tr>
              </table>
            </div>

            <p style="font-size: 14px; line-height: 1.6; color: #64748B; margin-top: 30px; margin-bottom: 0;">
              Por favor intenta llegar 5 minutos antes para brindarte la mejor experiencia.
            </p>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <p style="font-size: 13px; color: #475569;">© ${new Date().getFullYear()} Barber Hub. Todos los derechos reservados.</p>
          </div>
        </div>
      `,
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('Recordatorio enviado con éxito a:', email);
      return info;
    } catch (error) {
      console.error('Error al enviar el recordatorio:', error);
      throw error;
    }
  },
};

module.exports = emailService;