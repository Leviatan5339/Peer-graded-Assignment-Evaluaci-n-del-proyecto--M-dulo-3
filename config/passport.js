// Configuracion de Passport: estrategia local (email + password) y serializacion de la sesion
var passport = require('passport');
var LocalStrategy = require('passport-local').Strategy;
var Usuario = require('../models/usuario');

passport.use(
  new LocalStrategy({ usernameField: 'email', passwordField: 'password' }, async function (email, password, done) {
    try {
      var usuario = await Usuario.findOne({ email: (email || '').toLowerCase().trim() });
      if (!usuario) return done(null, false, { message: 'Email no existente o incorrecto' });
      if (!usuario.validPassword(password)) return done(null, false, { message: 'Password incorrecto' });
      if (!usuario.verificado) {
        return done(null, false, { message: 'Tu cuenta aun no esta verificada. Revisa el email de bienvenida.' });
      }
      return done(null, usuario);
    } catch (e) {
      return done(e);
    }
  })
);

// Guarda en la sesion solo el id del usuario
passport.serializeUser(function (usuario, cb) {
  cb(null, usuario.id);
});

// En cada peticion recupera el usuario completo a partir del id guardado en la sesion
passport.deserializeUser(async function (id, cb) {
  try {
    var usuario = await Usuario.findById(id);
    cb(null, usuario);
  } catch (e) {
    cb(e);
  }
});

module.exports = passport;
