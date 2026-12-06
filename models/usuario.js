var mongoose = require('mongoose');
var bcrypt = require('bcryptjs');
var crypto = require('crypto');
var Schema = mongoose.Schema;
var Token = require('./token');
var mailer = require('../mailer/mailer');

var regexEmail = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;

function validarEmail(email) {
  return regexEmail.test(email);
}

var usuarioSchema = new Schema({
  nombre: {
    type: String,
    trim: true,
    required: [true, 'El nombre es obligatorio'],
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    required: [true, 'El email es obligatorio'],
    unique: true,
    validate: [validarEmail, 'Ingresa un email valido'],
  },
  password: {
    type: String,
    required: [true, 'El password es obligatorio'],
    minlength: [6, 'El password debe tener al menos 6 caracteres'],
  },
  passwordResetToken: String,
  passwordResetTokenExpires: Date,
  verificado: { type: Boolean, default: false },
});

// El password se guarda encriptado (bcrypt). La validacion de longitud ocurre antes, con el texto original.
usuarioSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

usuarioSchema.methods.validPassword = function (password) {
  if (typeof password !== 'string') return false;
  return bcrypt.compareSync(password, this.password);
};

// Crea el token de verificacion y manda el email de bienvenida con el link para verificar la cuenta
usuarioSchema.methods.enviarEmailBienvenida = async function (host) {
  var token = new Token({ _userId: this.id, token: crypto.randomBytes(16).toString('hex') });
  await token.save();
  var link = 'http://' + host + '/token/confirmation/' + token.token;
  var correo = await mailer.enviar({
    to: this.email,
    subject: 'Verificacion de cuenta - Red de bicicletas',
    text: 'Hola ' + this.nombre + ',\n\nBienvenido a Red de bicicletas. Para verificar tu cuenta haz clic en este link:\n' + link + '\n',
    html:
      '<p>Hola ' + this.nombre + ',</p><p>Bienvenido a <b>Red de bicicletas</b>. Para verificar tu cuenta haz clic en este link:</p>' +
      '<p><a href="' + link + '">Verificar mi cuenta</a></p>',
  });
  return { token: token, link: link, correo: correo };
};

// Genera el token para recuperar el password (vence en 1 hora) y manda el email
usuarioSchema.methods.enviarEmailResetPassword = async function (host) {
  this.passwordResetToken = crypto.randomBytes(16).toString('hex');
  this.passwordResetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);
  await this.save();
  var link = 'http://' + host + '/resetPassword/' + this.passwordResetToken;
  var correo = await mailer.enviar({
    to: this.email,
    subject: 'Recuperar password - Red de bicicletas',
    text: 'Hola ' + this.nombre + ',\n\nPara crear un nuevo password haz clic en este link (vence en 1 hora):\n' + link + '\n',
    html:
      '<p>Hola ' + this.nombre + ',</p><p>Para crear un nuevo password haz clic en este link (vence en 1 hora):</p>' +
      '<p><a href="' + link + '">Cambiar mi password</a></p>',
  });
  return { link: link, correo: correo };
};

module.exports = mongoose.model('Usuario', usuarioSchema);
