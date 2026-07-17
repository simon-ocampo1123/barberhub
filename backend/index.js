const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const passwordRoutes = require('./routes/passwordRoutes');
const permissionsRoutes = require('./routes/permissionsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const barberoRoutes = require('./routes/barberRoutes');
const getBarbers = require('./routes/barberHomeRoutes');
const getServicios = require('./routes/servicesHomeRoutes');
const getHorarios = require('./routes/horarioRoutes');
const citasRoutes = require('./routes/citasRoutes');
const initCronJobs = require('./services/cronService');

// Configuración de Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Guardar archivos en la carpeta "uploads"
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Nombre único para el archivo
  },
});

const upload = multer({ storage });

// Inicializar express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rutas
app.get('/', (req, res) => {
  res.send('API de Barber Hub funcionando correctamente');
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Rutas de recuperación de contraseña
app.use('/api/password', passwordRoutes);

// Ruta de los permisos a cliente y barbero
app.use('/api/permisos', permissionsRoutes);

// Ruta para las estadísticas del panel
app.use('/api/admin', adminRoutes);

// Rutas de barberos
app.use('/api/barberos', barberoRoutes);

// Servir imágenes estáticamente
app.use("/uploads", express.static("uploads"));

//ruta para traer barberos al home
app.use("/api/getBarbers", getBarbers);

//ruta para traer barberos al home
app.use("/api/getServicios", getServicios);

//ruta para traer los horarios
app.use("/api/getHorarios", getHorarios);

// Rutas de citas
app.use("/api/citas", citasRoutes);

// Iniciar el servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);

  // Probar la conexión a la base de datos al iniciar
  const connected = await testConnection();
  if (connected) {
    console.log('Listo para recibir solicitudes');
    
    // Inicializar tareas programadas (cron jobs)
    initCronJobs();
  } else {
    console.log('El servidor se ha iniciado pero hay problemas con la base de datos');
  }
});