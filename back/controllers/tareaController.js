const mongoose = require('mongoose');
const Columna = require('../models/Columna');
const Tarea = require('../models/Tarea');

// POST /api/tareas
exports.crearTarea = async (req, res) => {
  try {
    const { columna, titulo, descripcion, etiqueta, prioridad, fechaLimite, orden } = req.body;
    if (!mongoose.isValidObjectId(columna)) {
      return res.status(400).json({ mensaje: 'Columna inválida' });
    }
    if (typeof titulo !== 'string' || !titulo.trim()) {
      return res.status(400).json({ mensaje: 'El título es obligatorio' });
    }
    if (orden !== undefined && (typeof orden !== 'number' || Number.isNaN(orden))) {
      return res.status(400).json({ mensaje: 'El orden tiene que ser un número' });
    }
    if (!(await Columna.exists({ _id: columna }))) {
      return res.status(404).json({ mensaje: 'Columna no encontrada' });
    }
    // Si no mandan orden, va al final de la columna
    let ordenFinal = orden;
    if (ordenFinal === undefined) {
      const ultima = await Tarea.findOne({ columna }).sort({ orden: -1 });
      ordenFinal = ultima ? ultima.orden + 1 : 1;
    }
    const datos = { columna, titulo: titulo.trim(), orden: ordenFinal };
    if (descripcion !== undefined) datos.descripcion = descripcion;
    if (etiqueta !== undefined) datos.etiqueta = etiqueta;
    if (prioridad !== undefined) datos.prioridad = prioridad;
    if (fechaLimite !== undefined) datos.fechaLimite = fechaLimite;

    const tarea = await Tarea.create(datos);
    res.status(201).json(tarea);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: 'Error al crear la tarea', error: error.message });
  }
};

// PUT /api/tareas/:id
exports.actualizarTarea = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }
    const { titulo, descripcion, etiqueta, prioridad, fechaLimite, orden } = req.body;
    if (titulo !== undefined && (typeof titulo !== 'string' || !titulo.trim())) {
      return res.status(400).json({ mensaje: 'El título no puede estar vacío' });
    }
    if (orden !== undefined && (typeof orden !== 'number' || Number.isNaN(orden))) {
      return res.status(400).json({ mensaje: 'El orden tiene que ser un número' });
    }
    const cambios = {};
    if (titulo !== undefined) cambios.titulo = titulo.trim();
    if (descripcion !== undefined) cambios.descripcion = descripcion;
    if (etiqueta !== undefined) cambios.etiqueta = etiqueta;
    if (prioridad !== undefined) cambios.prioridad = prioridad;
    if (fechaLimite !== undefined) cambios.fechaLimite = fechaLimite;
    if (orden !== undefined) cambios.orden = orden;

    const tarea = await Tarea.findByIdAndUpdate(id, cambios, { returnDocument: 'after', runValidators: true });
    if (!tarea) return res.status(404).json({ mensaje: 'Tarea no encontrada' });
    res.json(tarea);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: 'Error al actualizar la tarea', error: error.message });
  }
};

// DELETE /api/tareas/:id
exports.eliminarTarea = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }
    const tarea = await Tarea.findByIdAndDelete(id);
    if (!tarea) return res.status(404).json({ mensaje: 'Tarea no encontrada' });
    res.json({ mensaje: 'Tarea eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar la tarea', error: error.message });
  }
};

// PATCH /api/tareas/:id/mover  -> body: { "columna": "<id de la columna destino>" }
exports.moverTarea = async (req, res) => {
  try {
    const { id } = req.params;
    const { columna } = req.body;
    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(columna)) {
      return res.status(400).json({ mensaje: 'ID inválido' });
    }
    if (!(await Columna.exists({ _id: columna }))) {
      return res.status(404).json({ mensaje: 'Columna destino no encontrada' });
    }
    const ultima = await Tarea.findOne({ columna }).sort({ orden: -1 });
    const nuevoOrden = ultima ? ultima.orden + 1 : 1;

    const tarea = await Tarea.findByIdAndUpdate(
      id,
      { columna, orden: nuevoOrden },
      { returnDocument: 'after', },
    );
    if (!tarea) return res.status(404).json({ mensaje: 'Tarea no encontrada' });
    res.json(tarea);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ mensaje: error.message });
    }
    res.status(500).json({ mensaje: 'Error al mover la tarea', error: error.message });
  }
};

// GET /api/tareas/buscar?q=texto
exports.buscarTareas = async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json([]);

    // Escapamos caracteres especiales para que "(" o "?" no rompan la búsqueda
    const texto = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(texto, 'i');

    const tareas = await Tarea.find({
      $or: [{ titulo: regex }, { descripcion: regex }],
    })
      .populate({
        path: 'columna',
        select: 'nombre tablero',
        populate: { path: 'tablero', select: 'nombre color' },
      })
      .lean();

    const resultados = tareas
      .filter((t) => t.columna && t.columna.tablero)
      .map((t) => ({
        _id: t._id,
        titulo: t.titulo,
        descripcion: t.descripcion,
        etiqueta: t.etiqueta,
        prioridad: t.prioridad,
        fechaLimite: t.fechaLimite,
        columna: { _id: t.columna._id, nombre: t.columna.nombre },
        tablero: {
          _id: t.columna.tablero._id,
          nombre: t.columna.tablero.nombre,
          color: t.columna.tablero.color,
        },
      }));

    res.json(resultados);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error en la búsqueda', error: error.message });
  }
};