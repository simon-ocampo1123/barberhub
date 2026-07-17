const db = require('../config/db');

exports.createCita = async (req, res) => {
  try {
    const { usuario_id, barbero_id, servicio_id, fecha, hora, estado = 'pendiente', notas = '' } = req.body;
    
    // Si servicio_id viene como array (por la selección múltiple), tomamos el primero
    // para no violar restricciones de llave foránea si la columna es INT.
    const servId = Array.isArray(servicio_id) ? servicio_id[0] : servicio_id;

    const query = `
      INSERT INTO citas (usuario_id, barbero_id, servicio_id, fecha, hora, estado, notas) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await db.query(query, [usuario_id, barbero_id, servId, fecha, hora, estado, notas]);

    res.status(201).json({ 
      success: true, 
      message: 'Cita agendada exitosamente',
      citaId: result.insertId 
    });
  } catch (error) {
    console.error('Error al crear cita:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al agendar la cita', 
      error: error.message 
    });
  }
};

exports.getUserCitas = async (req, res) => {
  try {
    const usuarioId = req.params.id;
    
    // Obtener las citas del usuario, haciendo JOIN para traer detalles del barbero y el servicio
    const query = `
      SELECT 
        c.id, c.fecha, c.hora, c.estado, c.precio_final,
        s.nombre as servicio_nombre, s.duracion, s.precio as servicio_precio,
        u.nombre as barbero_nombre
      FROM citas c
      LEFT JOIN servicios s ON c.servicio_id = s.id
      LEFT JOIN barberos b ON c.barbero_id = b.id
      LEFT JOIN usuarios u ON b.usuario_id = u.id
      WHERE c.usuario_id = ?
      ORDER BY c.fecha DESC, c.hora DESC
    `;
    
    const citas = await db.query(query, [usuarioId]);
    
    res.status(200).json({
      success: true,
      data: citas
    });
  } catch (error) {
    console.error('Error al obtener citas del usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener el historial de citas',
      error: error.message
    });
  }
};
