var express = require('express');
var router = express.Router();
var authController = require('../../controllers/api/authControllerAPI');

router.post('/authenticate', authController.authenticate);

module.exports = router;
