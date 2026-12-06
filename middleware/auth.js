var jwt = require('jsonwebtoken');
var config = require('../config/config');

// Paginas web: si no hay sesion, redirige al login
exports.loggedIn = function (req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  console.log('Usuario sin loguearse, redirigiendo a /login');
  res.redirect('/login');
};

// API: exige un token JWT valido en el header x-access-token (o Authorization: Bearer ...)
exports.validarUsuarioJWT = function (req, res, next) {
  var token = req.headers['x-access-token'];
  var autorizacion = req.headers['authorization'];
  if (!token && autorizacion && autorizacion.indexOf('Bearer ') === 0) {
    token = autorizacion.slice(7);
  }
  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Token no enviado. Autenticate primero en POST /api/auth/authenticate',
      data: null,
    });
  }
  jwt.verify(token, config.jwtSecret, function (err, decoded) {
    if (err) {
      return res.status(401).json({ status: 'error', message: 'Token invalido: ' + err.message, data: null });
    }
    req.userId = decoded.id;
    next();
  });
};
