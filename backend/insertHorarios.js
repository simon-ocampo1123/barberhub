const db = require('./config/db');

async function insertarHorarios() {
  try {
    const barberos = await db.query('SELECT id FROM barberos');
    console.log('Barberos encontrados:', barberos);

    const diasLaborales = [
      { dia: 'Lunes',      inicio: '09:00:00', fin: '20:00:00' },
      { dia: 'Martes',     inicio: '09:00:00', fin: '20:00:00' },
      { dia: 'Miércoles',  inicio: '09:00:00', fin: '20:00:00' },
      { dia: 'Jueves',     inicio: '09:00:00', fin: '20:00:00' },
      { dia: 'Viernes',    inicio: '09:00:00', fin: '20:00:00' },
      { dia: 'Sábado',     inicio: '09:00:00', fin: '18:00:00' },
    ];

    for (const barbero of barberos) {
      for (const d of diasLaborales) {
        const existe = await db.query(
          'SELECT id FROM horarios_barberos WHERE barbero_id = ? AND dia_semana = ?',
          [barbero.id, d.dia]
        );
        if (existe.length === 0) {
          await db.query(
            'INSERT INTO horarios_barberos (barbero_id, dia_semana, hora_inicio, hora_fin, activo) VALUES (?, ?, ?, ?, 1)',
            [barbero.id, d.dia, d.inicio, d.fin]
          );
          console.log(`✅ Insertado ${d.dia} para barbero ID ${barbero.id}`);
        } else {
          console.log(`⚠️  Ya existe ${d.dia} para barbero ID ${barbero.id}`);
        }
      }
    }

    console.log('\n✅ Proceso completado!');
    const todos = await db.query('SELECT * FROM horarios_barberos ORDER BY barbero_id, dia_semana');
    console.log('\nTotal registros:', todos.length);
    todos.forEach(h => console.log(`  Barbero ${h.barbero_id} | ${h.dia_semana} | ${h.hora_inicio} - ${h.hora_fin}`));

  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

insertarHorarios();
