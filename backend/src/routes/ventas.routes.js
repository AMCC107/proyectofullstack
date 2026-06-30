const { Router } = require('express');
const { registrarVenta, ventasDelDia } = require('../controllers/ventas.controller');

const router = Router();

router.get('/hoy', ventasDelDia);
router.post('/', registrarVenta);

module.exports = router;
