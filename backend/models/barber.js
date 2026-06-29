const db = require('../config/db');

const Barber = {
  // Crear un nuevo barbero
  create: async (barberoData) => {
    const { usuario_id, descripcion, foto_perfil } = barberoData;
    const query = `
      INSERT INTO barberos (usuario_id, descripcion, foto_perfil)
      VALUES (?, ?, ?)
    `;

    try {
      const [resultado] = await db.query(query, [usuario_id, descripcion, foto_perfil]);
      console.log('Resultado de la inserción en barberos:', resultado);
      return resultado.insertId; // Devuelve el ID del barbero creado
    } catch (error) {
      console.error('Error al insertar barbero:', error);
      throw error;
    }
  },
};

module.exports = Barber;