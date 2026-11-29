const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const ctrl = require('../controllers/tableroController');
const columnaCtrl = require('../controllers/columnaController');

router.use(authMiddleware);

router.get('/', ctrl.listarTableros);
router.post('/', ctrl.crearTablero);
router.put('/:id', ctrl.actualizarTablero);
router.delete('/:id', ctrl.eliminarTablero);

router.get('/:id/columnas', columnaCtrl.columnasDeTablero);
router.get('/:id', ctrl.obtenerTablero);

module.exports = router;