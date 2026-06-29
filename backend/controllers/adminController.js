const db = require("../config/db");

const adminController = {
  // Obtener estadísticas generales del sistema
  getDashboardStats: async (req, res) => {
    try {
      // Total de ingresos este mes (solo de citas completadas)
      const ingresosQuery = `
        SELECT COALESCE(SUM(s.precio), 0) AS ingresos
        FROM citas c
        JOIN servicios s ON c.servicio_id = s.id
        WHERE c.estado = 'completada' 
          AND MONTH(c.fecha) = MONTH(CURRENT_DATE()) 
          AND YEAR(c.fecha) = YEAR(CURRENT_DATE());
      `;
      const ingresosResult = await db.query(ingresosQuery);

      // Total de citas esta semana
      const citasTotalesQuery = `
        SELECT COUNT(*) AS totalCitas
        FROM citas
        WHERE YEARWEEK(fecha, 1) = YEARWEEK(CURDATE(), 1);
      `;
      const citasTotalesResult = await db.query(citasTotalesQuery);

      // Barberos activos (usuarios con rol 'barbero')
      const barberosActivosQuery = `
        SELECT COUNT(*) AS barberosActivos
        FROM usuarios
        WHERE rol = 'barbero';  -- Filtra por rol 'barbero'
      `;
      const barberosActivosResult = await db.query(barberosActivosQuery);

      // Total de citas completadas este mes
      const citasCompletadasQuery = `
        SELECT COUNT(*) AS citasCompletadas
        FROM citas
        WHERE estado = 'completada' 
          AND MONTH(fecha) = MONTH(CURRENT_DATE()) 
          AND YEAR(fecha) = YEAR(CURRENT_DATE());
      `;
      const citasCompletadasResult = await db.query(citasCompletadasQuery);

      // Total de clientes registrados
      const clientesRegistradosQuery = `
        SELECT COUNT(*) AS clientesRegistrados
        FROM usuarios
        WHERE rol = 'cliente';  -- Filtra por rol 'cliente'
      `;
      const clientesRegistradosResult = await db.query(clientesRegistradosQuery);

      // Enviar la respuesta con todas las estadísticas
      res.json({
        ingresos: ingresosResult[0].ingresos,
        totalCitas: citasTotalesResult[0].totalCitas,
        barberosActivos: barberosActivosResult[0].barberosActivos,
        citasCompletadas: citasCompletadasResult[0].citasCompletadas,
        clientesRegistrados: clientesRegistradosResult[0].clientesRegistrados,
      });
    } catch (error) {
      console.error("Error al obtener estadísticas del dashboard:", error);
      res.status(500).json({ error: "Error al obtener estadísticas" });
    }
  },
};

module.exports = adminController;