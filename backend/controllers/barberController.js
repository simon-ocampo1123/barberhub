const db = require('../config/db');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const insertarBarbero = async (req, res) => {
  try {
    console.log('Datos recibidos en el cuerpo (req.body):', req.body);
    console.log('Archivo recibido (req.file):', req.file);

    const { nombre, telefono, email, password, descripcion, rol } = req.body;
    const foto = req.file;

    if (!nombre || !email || !password || !descripcion || !foto || !rol) {
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    const saltRounds = 10;
    const passwordEncriptada = await bcrypt.hash(password, saltRounds);
    console.log('Contraseña encriptada:', passwordEncriptada);

    const queryUsuario = `
      INSERT INTO usuarios (nombre, telefono, correo, contraseña, rol)
      VALUES (?, ?, ?, ?, ?)
    `;
    const resultadoUsuario = await db.query(queryUsuario, [nombre, telefono, email, passwordEncriptada, rol]);

    const usuarioId = resultadoUsuario.insertId;
    console.log('ID del usuario insertado:', usuarioId);

    const queryBarbero = `
      INSERT INTO barberos (usuario_id, descripcion, foto_perfil)
      VALUES (?, ?, ?)
    `;
    const rutaFoto = 'uploads/' + foto.filename;
    const consulta = await db.query(queryBarbero, [usuarioId, descripcion, rutaFoto]);

    console.log('Barbero insertado correctamente');
    console.log(consulta)

    res.status(201).json({
      id: usuarioId,
      mensaje: 'Barbero creado correctamente',
    });

  } catch (error) {
    console.error('Error al crear barbero:', error);
    res.status(500).json({ error: 'Error al crear barbero' });
  }
};

//barberos
const obtenerBarberos = async (req, res) => {
  try {
    console.log("Ejecutando consulta para obtener barberos...");

    const query = `
      SELECT b.id, u.nombre, u.telefono, u.correo, b.descripcion, b.foto_perfil
      FROM barberos b
      INNER JOIN usuarios u ON b.usuario_id = u.id
      `;

    const rows = await db.query(query);

    // Forzar que el resultado siempre sea un array
    const barberos = Array.isArray(rows) ? rows : [rows];

    //console.log("Barberos obtenidos de la base de datos:", JSON.stringify(barberos, null, 2));

    if (barberos.length === 0) {
      return res.status(404).json({ mensaje: "No hay barberos disponibles" });
    }

    res.status(200).json(barberos);
  } catch (error) {
    console.error("Error al obtener los barberos:", error);
    res.status(500).json({ error: "Error al obtener los barberos" });
  }
};

//editar barbero
const editarBarbero = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, telefono, email, descripcion } = req.body;
    const foto = req.file;

    console.log('Datos recibidos en el cuerpo (req.body):', req.body);
    console.log('Archivo recibido (req.file):', req.file);

    if (!id) {
      return res.status(400).json({ error: 'ID del barbero no proporcionado' });
    }

    const queryBarbero = `
      SELECT b.id, b.usuario_id, b.foto_perfil, u.nombre, u.telefono, u.correo, b.descripcion
      FROM barberos b
      INNER JOIN usuarios u ON b.usuario_id = u.id
      WHERE b.id = ?
      `;
    const [barbero] = await db.query(queryBarbero, [id]);

    if (!barbero) {
      return res.status(404).json({ error: 'Barbero no encontrado' });
    }

    const updateUsuarioQuery = `
      UPDATE usuarios
      SET nombre = ?, telefono = ?, correo = ?
      WHERE id = ?
        `;
    await db.query(updateUsuarioQuery, [nombre, telefono, email, barbero.usuario_id]);

    let nuevaRutaFoto = barbero.foto_perfil; // Mantener la ruta de la foto actual si no se cambia
    if (foto) {
      if (barbero.foto_perfil) {
        const fotoPath = path.join(__dirname, '../uploads', barbero.foto_perfil);
        if (fs.existsSync(fotoPath)) {
          fs.unlinkSync(fotoPath); // Eliminar el archivo
        }
      }
      nuevaRutaFoto = `uploads / ${ foto.filename } `;
    }

    const updateBarberoQuery = `
      UPDATE barberos
      SET descripcion = ?, foto_perfil = ?
      WHERE id = ?
        `;
    await db.query(updateBarberoQuery, [descripcion, nuevaRutaFoto, id]);

    res.status(200).json({ mensaje: 'Barbero actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar el barbero:', error);
    res.status(500).json({ error: 'Error al actualizar el barbero' });
  }
};

//eliminar barbero
const eliminarBarbero = async (req, res) => {
  try {
    const { id } = req.params;

    const queryBarbero = `
      SELECT b.id, b.usuario_id, b.foto_perfil
      FROM barberos b
      WHERE b.id = ?
      `;
    const [barbero] = await db.query(queryBarbero, [id]);

    if (!barbero) {
      return res.status(404).json({ error: 'Barbero no encontrado' });
    }

    if (barbero.foto_perfil) {
      const fotoPath = path.join(__dirname, '../uploads', barbero.foto_perfil);
      if (fs.existsSync(fotoPath)) {
        fs.unlinkSync(fotoPath); // Eliminar el archivo
      }
    }

    const deleteBarberoQuery = `
      DELETE FROM barberos
      WHERE id = ?
      `;
    await db.query(deleteBarberoQuery, [id]);

    const deleteUsuarioQuery = `
      DELETE FROM usuarios
      WHERE id = ?
      `;
    await db.query(deleteUsuarioQuery, [barbero.usuario_id]);

    res.status(200).json({ mensaje: 'Barbero eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar el barbero:', error);
    res.status(500).json({ error: 'Error al eliminar el barbero' });
  }
};




module.exports = {
  insertarBarbero,
  obtenerBarberos,
  editarBarbero,
  eliminarBarbero
};
