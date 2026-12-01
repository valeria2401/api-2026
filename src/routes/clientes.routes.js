import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.js';
import { 
    getClientes, 
    getClientesXID, 
    postCliente, 
    putCliente, 
    patchCliente, 
    deleteCliente 
} from '../controladores/clientesCtrl.js';

const router = Router();

router.get('/clientes', verificarToken, getClientes);
router.get('/clientes/:id', getClientesXID);
router.post('/clientes', postCliente);
router.put('/clientes/:id', putCliente);
router.patch('/clientes/:id', patchCliente);
router.delete('/clientes/:id', deleteCliente);

export default router;