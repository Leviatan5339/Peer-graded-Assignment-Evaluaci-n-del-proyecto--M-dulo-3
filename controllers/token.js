var Usuario = require('../models/usuario');
var Token = require('../models/token');

// GET /token/confirmation/:token  (link del email de bienvenida)
exports.confirmationGet = async function (req, res, next) {
  try {
    var token = await Token.findOne({ token: req.params.token });
    if (!token) {
      return res.status(400).render('session/mensaje', {
        titulo: 'Link no valido',
        mensaje: 'No encontramos un token de verificacion valido. Puede haber vencido.',
        vista: null,
      });
    }
    var usuario = await Usuario.findById(token._userId);
    if (!usuario) {
      return res.status(400).render('session/mensaje', {
        titulo: 'Usuario no encontrado',
        mensaje: 'No existe un usuario para este token.',
        vista: null,
      });
    }
    usuario.verificado = true;
    await usuario.save();
    await Token.deleteOne({ _id: token._id });
    res.redirect('/login');
  } catch (e) {
    next(e);
  }
};
