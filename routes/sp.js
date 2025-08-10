const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

/**
 * @swagger
 * /sp/ejecutar:
 *   post:
 *     summary: Ejecuta un procedimiento almacenado en PostgreSQL
 *     security:
 *       - bearerAuth: []
 *     tags: [Stored Procedures]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sp_name:
 *                 type: string
 *               params:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Procedimiento ejecutado correctamente
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Token inválido
 *       500:
 *         description: Error interno del servidor
 */
router.post('/ejecutar', auth, async (req, res) => {
  const { sp_name, params = [] } = req.body;

  // Validar nombre del SP para evitar inyección
  const spNamePattern = /^[a-zA-Z0-9_]+$/;
  if (!sp_name || !spNamePattern.test(sp_name)) {
    return res.status(400).json({ mensaje: 'Nombre de procedimiento inválido' });
  }

  try {
    const placeholders = params.map((_, i) => `$${i + 1}`).join(',');
    const query = `CALL ${sp_name}(${placeholders});`;

    await pool.query(query, params);

    res.status(200).json({ mensaje: `Procedimiento ${sp_name} ejecutado correctamente` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al ejecutar el procedimiento', error: error.message });
  }
});

module.exports = router;
