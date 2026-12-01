import jwt from 'jsonwebtoken';
import { conmysql } from '../bd.js';
import { config } from 'dotenv';
const JWT_SECRET = 'clave_secreta_api_2026';

export const login = async (req, res) => {
    try {
        const { usr_usuario, usr_clave } = req.body;

        const [users] = await conmysql.query(
            'SELECT usr_id, rol_id, usr_usuario, usr_nombre, usr_correo, usr_activo FROM usuarios WHERE usr_usuario = ? AND usr_clave = ?',
            [usr_usuario, usr_clave]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Usuario o clave incorrectos"
            });
        }

        const usuario = users[0];

        const [menu] = await conmysql.query(
            `SELECT m.men_icono AS icono, m.men_nombre AS descripcion, m.men_url AS url
             FROM menus m
             INNER JOIN roles_menus rm ON m.men_id = rm.men_id
             INNER JOIN usuarios u ON rm.rol_id = u.rol_id
             WHERE u.usr_usuario = ? AND m.men_activo = 1
             ORDER BY m.men_orden ASC`,
            [usuario.usr_usuario]
        );

        const token = jwt.sign(
            {
                usr_id: usuario.usr_id,
                usr_usuario: usuario.usr_usuario,
                rol_id: usuario.rol_id
            },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({
            message: "Login correcto",
            token,
            usuario,
            menu
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    }
};