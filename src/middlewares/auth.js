import jwt from 'jsonwebtoken';

const JWT_SECRET = 'clave_secreta_api_2026';

export const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('JWT ')) {
        return res.status(401).json({
            message: "Token requerido"
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            message: "Token inválido o expirado"
        });
    }
};