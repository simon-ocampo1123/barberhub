const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Método para ejecutar consultas
const query = async (sql, values) => {
  try {
    const [rows] = await pool.query(sql, values);
    return rows;
  } catch (error) {
    console.error('Error en la consulta:', error);
    throw error;
  }
};

// Función para probar la conexión
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Conexión a la base de datos establecida correctamente');
    connection.release();
    return true;
  } catch (error) {
    console.error('Error al conectar a la base de datos:', error);
    return false;
  }
};

module.exports = {
  pool, // Exportamos el pool directamente
  query, // Exportamos el método query
  testConnection,
};