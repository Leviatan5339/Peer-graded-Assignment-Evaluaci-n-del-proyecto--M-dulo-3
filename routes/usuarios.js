var express = require('express');
var router = express.Router();
var usuarioController = require('../controllers/usuario');
var auth = require('../middleware/auth');

// Registro abierto: cualquiera puede crear su cuenta
router.get('/create', usuarioController.create_get);
router.post('/create', usuarioController.create_post);

// El resto exige estar logueado
router.get('/', auth.loggedIn, usuarioController.list);
router.get('/:id/update', auth.loggedIn, usuarioController.update_get);
router.post('/:id/update', auth.loggedIn, usuarioController.update_post);
router.post('/delete', auth.loggedIn, usuarioController.delete_post);

module.exports = router;
