import { Router } from 'express';
import { 
    getProductos, 
    getProductosXID, 
    postProducto, 
    putProducto, 
    patchProducto, 
    deleteProducto 
} from '../controladores/productosCtrl.js';
import upload from '../middlewares/upload.js';

const router = Router();

router.get('/productos', getProductos);
router.get('/productos/:id', getProductosXID);
router.post('/productos', upload.single('imagen'), postProducto);
router.put('/productos/:id', upload.single('imagen'), putProducto);
router.patch('/productos/:id', patchProducto);
router.delete('/productos/:id', deleteProducto);

export default router;
