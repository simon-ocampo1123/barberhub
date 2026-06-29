const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Registro de usuario
exports.register = async (req, res) => {
  try {
    const { nombre, telefono, correo, contraseña, rol = 'cliente' } = req.body;

    // Verificar si el correo ya existe
    const [existingUsers] = await db.query(
      'SELECT * FROM usuarios WHERE correo = ?',
      [correo]
    );

    console.log('Resultado de la consulta (existingUsers):', existingUsers); // Depuración

    if (existingUsers && existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'El correo ya está registrado',
      });
    }

    // Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(contraseña, salt);

    // Insertar usuario
    const result = await db.query(
      'INSERT INTO usuarios (nombre, telefono, correo, contraseña, rol) VALUES (?, ?, ?, ?, ?)',
      [nombre, telefono, correo, hashedPassword, rol]
    );

    console.log('Resultado de la inserción:', result); // Depuración

    // Si es barbero, crear entrada en tabla barberos
    if (rol === 'barbero') {
      await db.query(
        'INSERT INTO barberos (usuario_id, descripcion) VALUES (?, ?)',
        [result.insertId, 'Nuevo barbero']
      );
    }

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      userId: result.insertId,
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      error: error.message,
    });
  }
};

// Login de usuario
exports.login = async (req, res) => {
  try {
    const { correo, contraseña } = req.body;

    // Buscar usuario
    const [user] = await db.query(
      'SELECT * FROM usuarios WHERE correo = ?',
      [correo]
    );

    console.log('Resultado de la consulta:', user); // Depuración

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    console.log('Usuario encontrado:', user); // Depuración

    // Verificar contraseña
    const isMatch = await bcrypt.compare(contraseña, user.contraseña);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
      });
    }

    // Generar token JWT
    const token = jwt.sign(
      { id: user.id, rol: user.rol },
      process.env.JWT_SECRET || 'barberHubSecret',
      { expiresIn: '1d' }
    );

    res.json({
      success: true,
      message: 'Login exitoso',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      error: error.message,
    });
  }
};