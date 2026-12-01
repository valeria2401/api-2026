import { Router } from 'express';
import {
    getPedidos,
    getPedidoXID,
    postPedido,
    putPedido,
    patchPedido,
    deletePedido
} from '../controladores/pedidosCtrl.js';

const router = Router();

router.get('/pedidos', getPedidos);
router.get('/pedidos/:id', getPedidoXID);
router.post('/pedidos', postPedido);
router.put('/pedidos/:id', putPedido);
router.patch('/pedidos/:id', patchPedido);
router.delete('/pedidos/:id', deletePedido);

export default router;