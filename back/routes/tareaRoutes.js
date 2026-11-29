const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const ctrl = require('../controllers/tareaController');

router.use(authMiddleware);

// OJO: /buscar tiene que ir ANTES de /:id
router.get('/buscar', ctrl.buscarTareas);

router.post('/', ctrl.crearTarea);
router.put('/:id', ctrl.actualizarTarea);
router.delete('/:id', ctrl.eliminarTarea);
router.patch('/:id/mover', ctrl.moverTarea);

module.exports = router;