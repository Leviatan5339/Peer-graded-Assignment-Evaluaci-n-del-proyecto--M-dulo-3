var express = require('express');
var router = express.Router();
var sessionController = require('../controllers/session');

router.get('/login', sessionController.login_get);
router.post('/login', sessionController.login_post);
router.get('/logout', sessionController.logout);
router.get('/forgotPassword', sessionController.forgotPassword_get);
router.post('/forgotPassword', sessionController.forgotPassword_post);
router.get('/resetPassword/:token', sessionController.resetPassword_get);
router.post('/resetPassword/:token', sessionController.resetPassword_post);

module.exports = router;
