const db = require('../config/db');

// Obtener todos los servicios
const getServicios = async (req, res) => {
  try {
    const queryServicios = `
      SELECT id, nombre, descripcion, duracion, precio 
      FROM servicios;
    `;
    
    // Ejecutar la consulta
    const servicios = await db.query(queryServicios);
    
    // Opcional: Formatear el precio si es necesario
    const serviciosFormateados = servicios.map(servicio => ({
      ...servicio,
      precio: parseFloat(servicio.precio) // Convertir a número flotante
    }));

    res.json(serviciosFormateados);
  } catch (error) {
    console.error("Error obteniendo servicios:", error);
    res.status(500).json({ error: "Error en el servidor al obtener servicios" });
  }
};

module.exports = { getServicios };