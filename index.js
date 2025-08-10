const express = require('express');
const cors = require('cors');
require('dotenv').config();

const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const app = express();

app.use(cors());
app.use(express.json());

// Configuración de Swagger ANTES de las rutas
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Backend con PostgreSQL',
      version: '1.0.0',
      description: 'API completa con autenticación JWT, procedimientos almacenados y documentación Swagger'
    },
    servers: [
      { 
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Servidor de desarrollo'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./routes/*.js'], // Busca documentación en todos los archivos de rutas
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);

// Middleware para servir la UI Swagger en /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    message: 'API Backend con PostgreSQL funcionando correctamente',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      sp: '/sp',
      docs: '/api-docs'
    }
  });
});

// Rutas de la API (importa tus routers)
app.use('/auth', require('./routes/auth'));
app.use('/sp', require('./routes/sp'));

// Middleware para manejar rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Ruta no encontrada',
    availableRoutes: ['/', '/auth', '/sp', '/api-docs']
  });
});

// Inicia el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en http://0.0.0.0:${PORT}`);
  console.log(`📚 Swagger docs disponibles en http://0.0.0.0:${PORT}/api-docs`);
  console.log(`🔐 Auth endpoints en http://0.0.0.0:${PORT}/auth`);
  console.log(`⚙️  SP endpoints en http://0.0.0.0:${PORT}/sp`);
});
