const pool = require("../config/db"); // Tu conexión a la base de datos

const getHorarios = async (req, res) => {
    try {
        console.log("Datos recibidos:", req.body); // 👀 Revisa esto en la consola

        const { barberoId, fecha, hora } = req.body;

        if (!barberoId || !fecha || !hora) {
            return res.status(400).json({ error: "Faltan datos en la solicitud" });
        }

        console.log("Verificando disponibilidad para:", { barberoId, fecha, hora });

        // Buscar si el barbero tiene citas en esa fecha y hora
        const [citas] = await pool.query(
            "SELECT * FROM citas WHERE barbero_id = ? AND fecha = ? AND hora = ? AND estado != 'Cancelada'",
            [barberoId, fecha, hora]
        );

        console.log("Citas encontradas:", citas);

        if (citas.length > 0) {
            return res.status(400).json({ disponible: false, mensaje: "El barbero ya tiene una cita en este horario" });
        }

        // Buscar disponibilidad en la tabla de horarios
        const [disponibilidad] = await pool.query(
            "SELECT * FROM horarios WHERE barbero_id = ? AND fecha = ? AND hora_inicio <= ? AND hora_fin > ?",
            [barberoId, fecha, hora, hora]
        );

        console.log("Disponibilidad encontrada:", disponibilidad);

        if (disponibilidad.length === 0) {
            return res.status(400).json({ disponible: false, mensaje: "El barbero no trabaja en este horario" });
        }

        return res.status(200).json({ disponible: true, mensaje: "El barbero está disponible" });

    } catch (error) {
        console.error("Error al verificar disponibilidad:", error);
        res.status(500).json({ error: "Error en el servidor" });
    }
};

module.exports = { getHorarios };
