import express from 'express';
import cors from 'cors';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// importar las rutas
import clientesRoutes from './routes/clientes.routes.js';
import productosRoutes from './routes/productos.routes.js'; 
import seguridadRoutes from './routes/seguridad.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';

// fin rutas
const app = express();
app.use(express.json());


//Hacer pública la carpeta uploads (antes de las rutas)
const uploadsPath = path.resolve(__dirname, '../uploads');

console.log('Carpeta uploads expuesta:'+__dirname, uploadsPath);
//app.use('/uploads', express.static(uploadsPath));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));


// permisos
app.use(cors());

// indicar las rutas
app.use('/api', clientesRoutes);
app.use('/api', productosRoutes);
app.use('/api', seguridadRoutes);
app.use('/api', pedidosRoutes);

app.use((req, res, next) => {
    res.status(400).json({
        message: "Endpoint not found"
    });
});

export default app;