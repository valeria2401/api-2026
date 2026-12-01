import { conmysql } from '../bd.js'

//listar los clientes "select * from clientes"
export const getClientes = async (req, res) => {
    try {
        const [result] = await conmysql.query('select * from clientes')
        res.json({
            total: result.length,
            data: result 
        })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//listar cliente por ID
export const getClientesXID = async (req, res) => {
    try {
        const [result] = await conmysql.query('select * from clientes where cli_id=?', [req.params.id])
        res.json({
            total: result.length,
            data: result 
        })
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" })
    }
}

//insertar cliente (POST)
export const postCliente = async (req, res) => {
    try {
        const { cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad } = req.body;
        const [result] = await conmysql.query(
            'INSERT INTO clientes (cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad,cli_fecha_creacion) VALUES (?, ?, ?, ?, ?, ?, ?now())',
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad]
        );
        res.send({
            id: result.insertId,
            message: "Cliente creado con éxito"
        });
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" });
    }
}

//modificar cliente con put (PUT)
export const putCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad } = req.body;
        const [result] = await conmysql.query(
            'UPDATE clientes SET cli_identificacion = ?, cli_nombre = ?, cli_telefono = ?, cli_correo = ?, cli_direccion = ?, cli_pais = ?, cli_ciudad = ? WHERE cli_id = ?',
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad, id]
        );
        
        if (result.affectedRows <= 0) return res.status(404).json({ message: "Cliente no encontrado" });

        res.json({ message: "Cliente actualizado con éxito" });
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" });
    }
}

//modificar cliente con patch (PATCH)
export const patchCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad } = req.body;
        
        const [result] = await conmysql.query(
            `UPDATE clientes SET 
                cli_identificacion = IFNULL(?, cli_identificacion), 
                cli_nombre = IFNULL(?, cli_nombre), 
                cli_telefono = IFNULL(?, cli_telefono), 
                cli_correo = IFNULL(?, cli_correo), 
                cli_direccion = IFNULL(?, cli_direccion), 
                cli_pais = IFNULL(?, cli_pais), 
                cli_ciudad = IFNULL(?, cli_ciudad) 
            WHERE cli_id = ?`,
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad, id]
        );

        if (result.affectedRows <= 0) return res.status(404).json({ message: "Cliente no encontrado" });

        res.json({ message: "Cliente actualizado parcialmente con éxito" });
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" });
    }
}

//delete cliente (DELETE)
export const deleteCliente = async (req, res) => {
    try {
        const [result] = await conmysql.query('DELETE FROM clientes WHERE cli_id = ?', [req.params.id]);

        if (result.affectedRows <= 0) return res.status(404).json({ message: "Cliente no encontrado" });

        res.sendStatus(204);
    } catch (error) {
        return res.status(500).json({ message: "error en el servidor" });
    }
}