const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const ctrl = require('../controllers/columnaController');

router.use(authMiddleware);

router.post('/', ctrl.crearColumna);
router.put('/:id', ctrl.actualizarColumna);
router.delete('/:id', ctrl.eliminarColumna);

module.exports = router;