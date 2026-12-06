var Usuario = require('../models/usuario');

exports.list = async function (req, res, next) {
  try {
    var usuarios = await Usuario.find({});
    res.render('usuarios/index', { usuarios: usuarios });
  } catch (e) {
    next(e);
  }
};

exports.create_get = function (req, res) {
  res.render('usuarios/create', { errors: {}, usuario: new Usuario() });
};

exports.create_post = async function (req, res, next) {
  var datos = { nombre: req.body.nombre, email: req.body.email };
  if (req.body.password !== req.body.confirm_password) {
    return res.render('usuarios/create', {
      errors: { confirm_password: { message: 'Los passwords no coinciden' } },
      usuario: new Usuario(datos),
    });
  }
  try {
    var usuario = await Usuario.create({ nombre: datos.nombre, email: datos.email, password: req.body.password });
    var resultado = await usuario.enviarEmailBienvenida(req.headers.host);
    res.render('session/mensaje', {
      titulo: 'Revisa tu correo',
      mensaje: 'Te enviamos un email de bienvenida con el link para verificar tu cuenta.',
      vista: resultado.correo.vista,
    });
  } catch (e) {
    if (e.code === 11000) {
      return res.render('usuarios/create', {
        errors: { email: { message: 'Ya existe un usuario con ese email' } },
        usuario: new Usuario(datos),
      });
    }
    if (e.name === 'ValidationError') {
      return res.render('usuarios/create', { errors: e.errors, usuario: new Usuario(datos) });
    }
    next(e);
  }
};

exports.update_get = async function (req, res, next) {
  try {
    var usuario = await Usuario.findById(req.params.id);
    if (!usuario) return res.redirect('/usuarios');
    res.render('usuarios/update', { errors: {}, usuario: usuario });
  } catch (e) {
    next(e);
  }
};

exports.update_post = async function (req, res, next) {
  try {
    var usuario = await Usuario.findById(req.params.id);
    if (!usuario) return res.redirect('/usuarios');
    usuario.nombre = req.body.nombre;
    try {
      await usuario.save();
    } catch (e) {
      if (e.name === 'ValidationError') {
        return res.render('usuarios/update', { errors: e.errors, usuario: usuario });
      }
      throw e;
    }
    res.redirect('/usuarios');
  } catch (e) {
    next(e);
  }
};

exports.delete_post = async function (req, res, next) {
  try {
    await Usuario.findByIdAndDelete(req.body.id);
    res.redirect('/usuarios');
  } catch (e) {
    next(e);
  }
};
