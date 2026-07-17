const db = require('./config/db');

async function run() {
  try {
    console.log('Agregando columna recordatorio_enviado a citas...');
    await db.query(`ALTER TABLE citas ADD COLUMN recordatorio_enviado TINYINT(1) DEFAULT 0;`);
    console.log('Columna agregada exitosamente.');
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('La columna ya existe. Todo listo.');
    } else {
      console.error('Error:', error);
    }
  } finally {
    process.exit();
  }
}

run();
