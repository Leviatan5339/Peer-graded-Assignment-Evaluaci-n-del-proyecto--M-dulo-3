var passport = require('../config/passport');
var Usuario = require('../models/usuario');

exports.login_get = function (req, res) {
  res.render('session/login', { info: null, email: '' });
};

exports.login_post = function (req, res, next) {
  passport.authenticate('local', function (err, usuario, info) {
    if (err) return next(err);
    if (!usuario) {
      var mensaje = info && info.message ? info.message : 'Credenciales incorrectas';
      return res.status(401).render('session/login', { info: { message: mensaje }, email: req.body.email || '' });
    }
    req.logIn(usuario, function (err) {
      if (err) return next(err);
      res.redirect('/bicicletas');
    });
  })(req, res, next);
};

exports.logout = function (req, res, next) {
  req.logout(function (err) {
    if (err) return next(err);
    res.redirect('/login');
  });
};

exports.forgotPassword_get = function (req, res) {
  res.render('session/forgotPassword', { info: null });
};

exports.forgotPassword_post = async function (req, res, next) {
  try {
    var email = (req.body.email || '').toString().toLowerCase().trim();
    var usuario = await Usuario.findOne({ email: email });
    if (!usuario) {
      return res.render('session/forgotPassword', { info: { message: 'No existe un usuario con ese email' } });
    }
    var resultado = await usuario.enviarEmailResetPassword(req.headers.host);
    res.render('session/mensaje', {
      titulo: 'Revisa tu correo',
      mensaje: 'Te enviamos un email con el link para crear un nuevo password.',
      vista: resultado.correo.vista,
    });
  } catch (e) {
    next(e);
  }
};

async function usuarioPorTokenDeReset(token) {
  return Usuario.findOne({ passwordResetToken: token, passwordResetTokenExpires: { $gt: new Date() } });
}

exports.resetPassword_get = async function (req, res, next) {
  try {
    var usuario = await usuarioPorTokenDeReset(req.params.token);
    if (!usuario) {
      return res.status(400).render('session/mensaje', {
        titulo: 'Link no valido',
        mensaje: 'El link para cambiar el password no existe o ya vencio. Pide uno nuevo.',
        vista: null,
      });
    }
    res.render('session/resetPassword', { errors: {}, token: req.params.token });
  } catch (e) {
    next(e);
  }
};

exports.resetPassword_post = async function (req, res, next) {
  try {
    var usuario = await usuarioPorTokenDeReset(req.params.token);
    if (!usuario) {
      return res.status(400).render('session/mensaje', {
        titulo: 'Link no valido',
        mensaje: 'El link para cambiar el password no existe o ya vencio. Pide uno nuevo.',
        vista: null,
      });
    }
    if (req.body.password !== req.body.confirm_password) {
      return res.render('session/resetPassword', {
        errors: { confirm_password: { message: 'Los passwords no coinciden' } },
        token: req.params.token,
      });
    }
    usuario.password = req.body.password;
    usuario.passwordResetToken = undefined;
    usuario.passwordResetTokenExpires = undefined;
    try {
      await usuario.save();
    } catch (e) {
      if (e.name === 'ValidationError') {
        return res.render('session/resetPassword', { errors: e.errors, token: req.params.token });
      }
      throw e;
    }
    res.redirect('/login');
  } catch (e) {
    next(e);
  }
};
