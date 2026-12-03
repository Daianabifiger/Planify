const mongoose = require('mongoose');
const Tablero = require('../models/Tablero');
const Columna = require('../models/Columna');
const Tarea = require('../models/Tarea');

// GET /api/tableros/:id/columnas -> columnas ordenadas, cada una con sus tareas
exports.columnasDeTablero = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: 'ID de tablero inválido' });
    }
    const tablero = await Tablero.findById(id);
    if (!tablero) return res.status(404).json({ mensaje: 'Tablero no encontrado' });

    const columnas = await Columna.find({ tablero: id }).sort({ orden: 1 }).lean();
    const tareas = await Tarea.find({
      columna: { $in: columnas.map((c) => c._id) },
    })
      .sort({ orden: 1 })
      .lean();

    const resultado = columnas.map((c) => ({
      ...c,
      tareas: tareas.filter((t) => String(t.columna) === String(c._id)),
    }));
    res.json(resultado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener las columnas', error: error.message });
  }
};

// POST /api/columnas
exports.crearColumna = async (req, res) => {
  try {
    const { tablero, nombre, orden } = req.body;
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ mensaje: 'El nombre es obligatorio' });
    }
    if (!mongoose.isValidObjectId(tablero)) {
      return res.status(400).json({ mensaje: 'Tablero inválido' });
    }
    if (orden !== undefined && (typeof orden !== 'number' || Number.isNaN(orden))) {
      return res.status(400).json({ mensaje: 'El orden tiene que ser un número' });
    }
    const existe = await Tablero.findById(tablero);
    if (!existe) return res.status(404).json({ mensaje: 'Tablero no encontrado' });

    let ordenFinal = orden;
    if (ordenFinal === undefined) {
      const ultima = await Columna.findOne({ tablero }).sort({ orden: -1 });
      ordenFinal = ultima ? ultima.orden + 1 : 1;
    }

    const columna = await Columna.create({
      tablero,
      nombre: nombre.trim(),
      orden: ordenFinal,
    });
    res.status(201).json(columna);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: 'Error al crear la columna', error: error.message });
  }
};

// PUT /api/columnas/:id
exports.actualizarColumna = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }
    const { nombre, orden } = req.body;
    if (nombre !== undefined && (typeof nombre !== 'string' || !nombre.trim())) {
      return res.status(400).json({ mensaje: 'El nombre no puede estar vacío' });
    }
    if (orden !== undefined && (typeof orden !== 'number' || Number.isNaN(orden))) {
      return res.status(400).json({ mensaje: 'El orden tiene que ser un número' });
    }
    const cambios = {};
    if (nombre !== undefined) cambios.nombre = nombre.trim();
    if (orden !== undefined) cambios.orden = orden;

    const columna = await Columna.findByIdAndUpdate(id, cambios, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!columna) return res.status(404).json({ mensaje: 'Columna no encontrada' });
    res.json(columna);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: 'Error al actualizar la columna', error: error.message });
  }
};

// DELETE /api/columnas/:id -> primero las tareas, después la columna
exports.eliminarColumna = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }
    const columna = await Columna.findById(id);
    if (!columna) return res.status(404).json({ mensaje: 'Columna no encontrada' });

    await Tarea.deleteMany({ columna: id });
    await columna.deleteOne();
    res.json({ mensaje: 'Columna eliminada junto con sus tareas' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar la columna', error: error.message });
  }
};