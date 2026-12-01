import { conmysql } from '../bd.js';

// Listar todos los productos
export const getProductos = async (req, res) => {
    try {
        const [result] = await conmysql.query('SELECT * FROM productos');
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Listar producto por ID
export const getProductosXID = async (req, res) => {
    try {
        const [result] = await conmysql.query('SELECT * FROM productos WHERE prod_id = ?', [req.params.id]);
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Insertar producto (POST)
export const postProducto = async (req, res) => {
    try {
        const {
            prod_codigo,
            prod_nombre,
            prod_descripcion,
            prod_stock,
            prod_stock_minimo,
            prod_precio,
            prod_activo
        } = req.body;

        const imagen = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        //console.log("Datos del producto:", req.body);
        //console.log("Archivo de imagen:", req.file);

        const [result] = await conmysql.query(
            `INSERT INTO productos (
                prod_codigo,
                prod_nombre,
                prod_descripcion,
                prod_stock,
                prod_stock_minimo,
                prod_precio,
                prod_activo,
                prod_imagen
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                prod_codigo,
                prod_nombre,
                prod_descripcion,
                prod_stock,
                prod_stock_minimo,
                prod_precio,
                prod_activo,
                imagen
            ]
        );

        return res.status(201).json({
            ok: true,
            id: result.insertId,
            message: "Producto creado con éxito"
        });
    } catch (error) {
        console.error("Error al registrar producto:", error);
        return res.status(500).json({
            ok: false,
            message: "Error al registrar el producto",
            error: error.message
        });
    }
};

// Modificar producto completo (PUT)
export const putProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const { prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen } = req.body;
        const [result] = await conmysql.query(
            'UPDATE productos SET prod_codigo = ?, prod_nombre = ?, prod_stock = ?, prod_precio = ?, prod_activo = ?, prod_imagen = ? WHERE prod_id = ?',
            [prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen, id]
        );

        if (result.affectedRows <= 0) return res.status(404).json({ message: "Producto no encontrado" });

        res.json({ message: "Producto actualizado con éxito" });
    } catch (error) {
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Modificar producto parcialmente (PATCH)
export const patchProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const { prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen } = req.body;

        const [result] = await conmysql.query(
            `UPDATE productos SET 
                prod_codigo = IFNULL(?, prod_codigo), 
                prod_nombre = IFNULL(?, prod_nombre), 
                prod_stock = IFNULL(?, prod_stock), 
                prod_precio = IFNULL(?, prod_precio), 
                prod_activo = IFNULL(?, prod_activo), 
                prod_imagen = IFNULL(?, prod_imagen) 
            WHERE prod_id = ?`,
            [prod_codigo, prod_nombre, prod_stock, prod_precio, prod_activo, prod_imagen, id]
        );

        if (result.affectedRows <= 0) return res.status(404).json({ message: "Producto no encontrado" });

        res.json({ message: "Producto actualizado parcialmente con éxito" });
    } catch (error) {
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Eliminar producto (DELETE)
export const deleteProducto = async (req, res) => {
    try {
        const [result] = await conmysql.query('DELETE FROM productos WHERE prod_id = ?', [req.params.id]);

        if (result.affectedRows <= 0) return res.status(404).json({ message: "Producto no encontrado" });

        res.sendStatus(204);
    } catch (error) {
        return res.status(500).json({ message: "Error en el servidor" });
    }
};