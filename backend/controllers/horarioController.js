const pool = require("../config/db"); // Tu conexión a la base de datos

// Días de la semana en español para coincidir con el enum en la DB
const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

const getHorarios = async (req, res) => {
    try {
        const { barbero, fecha } = req.query; // GET usa req.query, no req.body

        if (!barbero || !fecha) {
            return res.status(400).json({ error: "Faltan datos en la solicitud" });
        }

        // Obtener el día de la semana a partir de la fecha
        // Asegurar que la fecha se procese en la zona horaria local para evitar desfasajes
        const partesFecha = fecha.split("-"); // [YYYY, MM, DD]
        const fechaObj = new Date(partesFecha[0], partesFecha[1] - 1, partesFecha[2]);
        const diaSemana = DIAS_SEMANA[fechaObj.getDay()];

        // 1. Obtener horario del barbero para ese día
        const queryHorario = `
            SELECT hora_inicio, hora_fin 
            FROM horarios_barberos 
            WHERE barbero_id = ? AND dia_semana = ? AND activo = 1
        `;
        const horariosBarbero = await pool.query(queryHorario, [barbero, diaSemana]);

        // Si el barbero no trabaja ese día
        if (!horariosBarbero || horariosBarbero.length === 0) {
            return res.status(200).json({ mañana: [], tarde: [] });
        }

        const { hora_inicio, hora_fin } = horariosBarbero[0];

        // 2. Obtener las citas que ya tiene el barbero en esa fecha
        const queryCitas = `
            SELECT hora 
            FROM citas 
            WHERE barbero_id = ? AND fecha = ? AND estado != 'cancelada'
        `;
        const citasExistentes = await pool.query(queryCitas, [barbero, fecha]);

        // Mapear las citas a un array de horas ocupadas para fácil comparación (ej: "09:00")
        const horasOcupadas = citasExistentes.map(cita => {
            // cita.hora puede venir como "09:00:00", la acortamos a "09:00"
            return typeof cita.hora === 'string' ? cita.hora.substring(0, 5) : cita.hora;
        });

        // 3. Generar franjas horarias (intervalos de 1 hora)
        let horaActual = parseInt(hora_inicio.split(":")[0]);
        const horaFinNum = parseInt(hora_fin.split(":")[0]);

        const franjasMañana = [];
        const franjasTarde = [];

        while (horaActual < horaFinNum) {
            // Formatear a dos dígitos (ej: "09", "10")
            const horaString = horaActual.toString().padStart(2, '0') + ":00";

            // Determinar si está disponible
            const disponible = !horasOcupadas.includes(horaString);

            const slot = { hora: horaString, disponible };

            // Separar en mañana (< 12) y tarde (>= 12)
            if (horaActual < 12) {
                franjasMañana.push(slot);
            } else {
                franjasTarde.push(slot);
            }

            horaActual++;
        }

        // 4. Retornar el objeto estructurado para el frontend
        return res.status(200).json({
            mañana: franjasMañana,
            tarde: franjasTarde
        });

    } catch (error) {
        console.error("Error al obtener disponibilidad:", error);
        res.status(500).json({ error: "Error en el servidor" });
    }
};

module.exports = { getHorarios };
