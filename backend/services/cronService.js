const cron = require('node-cron');
const db = require('../config/db');
const emailService = require('./emailService');

const initCronJobs = () => {
  // Se ejecuta cada minuto para comprobar citas que faltan 60 min
  cron.schedule('* * * * *', async () => {
    try {
      console.log('Verificando citas para enviar recordatorios...');
      
      const query = `
        SELECT 
          c.id, c.fecha, c.hora, c.estado,
          u.nombre AS cliente_nombre, u.correo AS cliente_correo,
          s.nombre AS servicio_nombre,
          b_u.nombre AS barbero_nombre
        FROM citas c
        JOIN usuarios u ON c.usuario_id = u.id
        JOIN servicios s ON c.servicio_id = s.id
        JOIN barberos b ON c.barbero_id = b.id
        JOIN usuarios b_u ON b.usuario_id = b_u.id
        WHERE c.estado = 'pendiente' 
          AND c.recordatorio_enviado = 0
          AND TIMESTAMP(c.fecha, c.hora) BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 65 MINUTE)
          AND TIMESTAMP(c.fecha, c.hora) > NOW()
      `;
      
      const citasAviso = await db.query(query);
      
      if (citasAviso.length > 0) {
        console.log(`Se encontraron ${citasAviso.length} citas para recordar.`);
        
        for (const cita of citasAviso) {
          try {
            const formateadorFecha = new Intl.DateTimeFormat('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            const fechaParseada = new Date(cita.fecha);
            // Ajustar zona horaria si es necesario o simplemente usar substring para mostrar
            const fechaStr = cita.fecha instanceof Date ? formateadorFecha.format(cita.fecha) : cita.fecha;
            
            await emailService.sendAppointmentReminder(
              cita.cliente_correo,
              cita.cliente_nombre,
              cita.barbero_nombre,
              cita.servicio_nombre,
              fechaStr,
              cita.hora.substring(0, 5) // "14:00:00" -> "14:00"
            );
            
            // Marcar como enviado
            await db.query(`UPDATE citas SET recordatorio_enviado = 1 WHERE id = ?`, [cita.id]);
            console.log(`Recordatorio enviado a la cita ID: ${cita.id}`);
          } catch (err) {
            console.error(`Error al enviar recordatorio a la cita ${cita.id}:`, err);
          }
        }
      }
    } catch (error) {
      console.error('Error general en el cron job de recordatorios:', error);
    }
  });
  
  console.log('Servicio de cron (Recordatorios) inicializado correctamente.');
};

module.exports = initCronJobs;
