const mongoose = require('mongoose');
const Tablero = require('../models/Tablero');
const Columna = require('../models/Columna');
const Tarea = require('../models/Tarea');

// GET 
exports.listarTableros = async (req, res) => {
    try {
        const tableros = await Tablero.find().sort({ createdAt: -1 }).lean();
        const resultado = await Promise.all(
            tableros.map(async (t) => {
                const columnas = await Columna.find({ tablero: t._id }).select('_id');
                const cantidadTareas = await Tarea.countDocuments({
                    columna: { $in: columnas.map((c) => c._id) },
                });
                return { ...t, cantidadTareas };
            })
        );
        res.json(resultado);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al listar tableros', error: error.message });
    }
};

// GET 
exports.obtenerTablero = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ mensaje: 'ID inválido' });
        }
        const tablero = await Tablero.findById(id);
        if (!tablero) return res.status(404).json({ mensaje: 'Tablero no encontrado' });
        res.json(tablero);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener el tablero', error: error.message });
    }
};

// POST
exports.crearTablero = async (req, res) => {
    try {
        const { nombre, color, destacado } = req.body;
        if (typeof nombre !== 'string' || !nombre.trim()) {
            return res.status(400).json({ mensaje: 'El nombre es obligatorio' });
        }
        const datosTablero = {
            nombre: nombre.trim(),
            color,
            ...(destacado !== undefined ? { destacado: Boolean(destacado) } : {}),
        };
        const tablero = await Tablero.create(datosTablero);
        res.status(201).json(tablero);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ mensaje: error.message });
        }
        res.status(500).json({ mensaje: 'Error al crear el tablero', error: error.message });
    }
};

// PUT 
exports.actualizarTablero = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ mensaje: 'ID inválido' });
        }
        const { nombre, color, destacado } = req.body;
        if (nombre !== undefined && (typeof nombre !== 'string' || !nombre.trim())) {
            return res.status(400).json({ mensaje: 'El nombre no puede estar vacío' });
        }
        const cambios = {};
        if (nombre !== undefined) cambios.nombre = nombre.trim();
        if (color !== undefined) cambios.color = color;
        if (destacado !== undefined) cambios.destacado = Boolean(destacado);

        const tablero = await Tablero.findByIdAndUpdate(id, cambios, {
            returnDocument: 'after',
            runValidators: true,
        });
        if (!tablero) return res.status(404).json({ mensaje: 'Tablero no encontrado' });
        res.json(tablero);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ mensaje: error.message });
        }
        res.status(500).json({ mensaje: 'Error al actualizar el tablero', error: error.message });
    }
};

// DELETE: Borrado en cascada
exports.eliminarTablero = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ mensaje: 'ID inválido' });
        }
        const tablero = await Tablero.findById(id);
        if (!tablero) return res.status(404).json({ mensaje: 'Tablero no encontrado' });

        const columnas = await Columna.find({ tablero: id }).select('_id');
        await Tarea.deleteMany({ columna: { $in: columnas.map((c) => c._id) } });
        await Columna.deleteMany({ tablero: id });
        await tablero.deleteOne();

        res.json({ mensaje: 'Tablero eliminado junto con sus columnas y tareas' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al eliminar el tablero', error: error.message });
    }
};