const db = require('../config/db'); 

// Asignar permisos según el rol
const assignPermissions = async (req, res) => {
    try {
        const roles = {
            cliente: ['agendar_cita', 'eliminar_cita', 'editar_cita'],
            barbero: ['editar_cita_barbero', 'eliminar_cita_barbero']
        };

        // Obtiene todos los usuarios con roles específicos
        const [users] = await db.query("SELECT id, rol FROM usuarios");

        for (const user of users) {
            const permissions = roles[user.rol] || []; // Obtiene los permisos del rol

            for (const permission of permissions) {
                // Inserta los permisos solo si no existen para evitar duplicados
                await db.query(
                    `INSERT IGNORE INTO usuario_permisos (usuario_id, permiso_id)
                     SELECT ?, id FROM permisos WHERE nombre = ?`,
                    [user.id, permission]
                );
            }
        }

        res.status(200).json({ message: "Permisos asignados correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al asignar permisos" });
    }
};

module.exports = { assignPermissions };
