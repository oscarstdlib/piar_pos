const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login de usuario y obtención de token JWT
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               correo:
 *                 type: string
 *               contrasena:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login exitoso
 *       401:
 *         description: Usuario o contraseña incorrectos
 */
router.post('/login', async (req, res) => {
    const { correo, contrasena } = req.body;

    try {
        const result = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (result.rows.length === 0) {
            return res.status(401).json({ mensaje: 'Usuario no encontrado' });
        }

        const user = result.rows[0];

        const passCheck = await pool.query(
          "SELECT crypt($1, contrasena) = contrasena AS valid FROM usuarios WHERE correo = $2",
          [contrasena, correo]
        );
        if (!passCheck.rows[0].valid) {
            return res.status(401).json({ mensaje: 'Contraseña incorrecta' });
        }

        const token = jwt.sign({ id: user.usuario_id, correo: user.correo }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({ token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
});

/**
 * @swagger
 * /auth/registrar:
 *   post:
 *     summary: Registro de nuevo usuario
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - apellido
 *               - correo
 *               - contrasena
 *               - tipo_id
 *             properties:
 *               nombre:
 *                 type: string
 *               apellido:
 *                 type: string
 *               correo:
 *                 type: string
 *               contrasena:
 *                 type: string
 *               tipo_id:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Usuario registrado correctamente
 *       400:
 *         description: Datos inválidos o correo ya registrado
 *       500:
 *         description: Error en el servidor
 */
router.post('/registrar', async (req, res) => {
    const { nombre, apellido, correo, contrasena, tipo_id } = req.body;

    if (!nombre || !apellido || !correo || !contrasena || !tipo_id) {
        return res.status(400).json({ mensaje: 'Faltan datos requeridos' });
    }

    try {
        // Verificar si correo ya existe
        const existe = await pool.query('SELECT 1 FROM usuarios WHERE correo = $1', [correo]);
        if (existe.rows.length > 0) {
            return res.status(400).json({ mensaje: 'El correo ya está registrado' });
        }

        // Llamar al procedimiento almacenado
        await pool.query('CALL sp_registrar_usuario($1, $2, $3, $4, $5, NULL)', [nombre, apellido, correo, contrasena, tipo_id]);

        res.status(200).json({ mensaje: 'Usuario registrado correctamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al registrar usuario' });
    }
});

module.exports = router;

