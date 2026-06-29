const bcrypt = require('bcryptjs');

const nuevaContraseña = 'mamapapa100'; // Cambia esto si necesitas otra contraseña
const saltRounds = 10;

bcrypt.hash(nuevaContraseña, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error al encriptar:', err);
  } else {
    console.log('Contraseña encriptada:', hash);
  }
});