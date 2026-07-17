const db = require('../config/db');

// Obtener barberos con su foto
const getBarbers = async (req, res) => {
  try {
    const queryBarber = `
      SELECT b.id AS id, u.nombre, b.foto_perfil 
      FROM usuarios u
      JOIN barberos b ON u.id = b.usuario_id
      WHERE u.rol = 'barbero';
    `;
    const barberos = await db.query(queryBarber);
    
    // Ajustar la ruta de la imagen
    const barberosConImagen = barberos.map(barbero => ({
      ...barbero,
      foto_perfil: barbero.foto_perfil ? `http://localhost:3001/${barbero.foto_perfil}` : "/placeholder.svg"
    }));

    res.json(barberosConImagen);
  } catch (error) {
    console.error("Error obteniendo barberos:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
};

module.exports = { getBarbers };
