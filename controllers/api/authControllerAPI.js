var jwt = require('jsonwebtoken');
var Usuario = require('../../models/usuario');
var config = require('../../config/config');

// POST /api/auth/authenticate  { email, password }  ->  { data: { usuario, token } }
exports.authenticate = async function (req, res) {
  try {
    var email = (req.body.email || '').toString().toLowerCase().trim();
    var usuario = await Usuario.findOne({ email: email });

    if (!usuario || !usuario.validPassword(req.body.password)) {
      return res.status(401).json({ status: 'error', message: 'Email o password incorrectos', data: null });
    }
    if (!usuario.verificado) {
      return res.status(401).json({ status: 'error', message: 'La cuenta aun no esta verificada', data: null });
    }

    var token = jwt.sign({ id: usuario._id, email: usuario.email }, config.jwtSecret, { expiresIn: '7d' });
    res.status(200).json({
      status: 'success',
      message: 'Usuario autenticado',
      data: { usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email }, token: token },
    });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message, data: null });
  }
};
