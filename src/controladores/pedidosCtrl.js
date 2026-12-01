import { conmysql } from '../bd.js';

// Listar todos los pedidos
export const getPedidos = async (req, res) => {
    try {
        const [result] = await conmysql.query('SELECT * FROM pedidos');
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Listar pedido por ID (incluyendo su detalle)
export const getPedidoXID = async (req, res) => {
    try {
        const { id } = req.params;
        const [pedido] = await conmysql.query('SELECT * FROM pedidos WHERE ped_id = ?', [id]);

        if (pedido.length === 0) {
            return res.status(404).json({ message: "Pedido no encontrado" });
        }

        const [detalle] = await conmysql.query(
            `SELECT d.*, p.prod_nombre, p.prod_codigo
             FROM pedidos_detalle d
             INNER JOIN productos p ON d.prod_id = p.prod_id
             WHERE d.ped_id = ?`,
            [id]
        );

        res.json({
            pedido: pedido[0],
            detalle
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Insertar pedido con su detalle (POST)
export const postPedido = async (req, res) => {
    const conn = await conmysql.getConnection();
    try {
        const {
            ped_numero,
            cli_id,
            usr_id,
            ped_fecha,
            ped_estado,
            ped_observacion,
            detalle = []
        } = req.body;

        await conn.beginTransaction();

        const [result] = await conn.query(
            `INSERT INTO pedidos (
                ped_numero,
                cli_id,
                usr_id,
                ped_fecha,
                ped_estado,
                ped_observacion
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [ped_numero, cli_id, usr_id, ped_fecha, ped_estado, ped_observacion]
        );

        const pedId = result.insertId;

        for (const item of detalle) {
            const cantidad = Number(item.det_cantidad);
            const precio = Number(item.det_precio);
            const subtotal = cantidad * precio;

            await conn.query(
                `INSERT INTO pedidos_detalle (
                    ped_id,
                    prod_id,
                    det_cantidad,
                    det_precio,
                    det_subtotal
                ) VALUES (?, ?, ?, ?, ?)`,
                [pedId, item.prod_id, cantidad, precio, subtotal]
            );
        }

        await conn.commit();

        res.status(201).json({
            id: pedId,
            message: "Pedido y detalle creados con éxito"
        });
    } catch (error) {
        await conn.rollback();
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    } finally {
        conn.release();
    }
};

// Modificar pedido completo (PUT)
export const putPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            ped_numero,
            cli_id,
            usr_id,
            ped_fecha,
            ped_estado,
            ped_observacion
        } = req.body;

        const [result] = await conmysql.query(
            `UPDATE pedidos SET
                ped_numero = ?,
                cli_id = ?,
                usr_id = ?,
                ped_fecha = ?,
                ped_estado = ?,
                ped_observacion = ?
            WHERE ped_id = ?`,
            [ped_numero, cli_id, usr_id, ped_fecha, ped_estado, ped_observacion, id]
        );

        if (result.affectedRows <= 0) {
            return res.status(404).json({ message: "Pedido no encontrado" });
        }

        res.json({ message: "Pedido actualizado con éxito" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Modificar pedido parcialmente (PATCH)
export const patchPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            ped_numero,
            cli_id,
            usr_id,
            ped_fecha,
            ped_estado,
            ped_observacion
        } = req.body;

        const [result] = await conmysql.query(
            `UPDATE pedidos SET
                ped_numero = IFNULL(?, ped_numero),
                cli_id = IFNULL(?, cli_id),
                usr_id = IFNULL(?, usr_id),
                ped_fecha = IFNULL(?, ped_fecha),
                ped_estado = IFNULL(?, ped_estado),
                ped_observacion = IFNULL(?, ped_observacion)
            WHERE ped_id = ?`,
            [ped_numero, cli_id, usr_id, ped_fecha, ped_estado, ped_observacion, id]
        );

        if (result.affectedRows <= 0) {
            return res.status(404).json({ message: "Pedido no encontrado" });
        }

        res.json({ message: "Pedido actualizado parcialmente con éxito" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    }
};

// Eliminar pedido (DELETE)
export const deletePedido = async (req, res) => {
    const conn = await conmysql.getConnection();
    try {
        const { id } = req.params;

        await conn.beginTransaction();
        await conn.query('DELETE FROM pedidos_detalle WHERE ped_id = ?', [id]);
        const [result] = await conn.query('DELETE FROM pedidos WHERE ped_id = ?', [id]);

        if (result.affectedRows <= 0) {
            await conn.rollback();
            return res.status(404).json({ message: "Pedido no encontrado" });
        }

        await conn.commit();
        res.sendStatus(204);
    } catch (error) {
        await conn.rollback();
        console.log(error);
        return res.status(500).json({ message: "Error en el servidor" });
    } finally {
        conn.release();
    }
};