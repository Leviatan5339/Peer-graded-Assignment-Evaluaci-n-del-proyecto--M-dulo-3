// Token de verificacion de cuenta: referencia al usuario, el token y la fecha de creacion
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var tokenSchema = new Schema({
  _userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Usuario' },
  token: { type: String, required: true },
  createdAt: { type: Date, required: true, default: Date.now, expires: 43200 }, // se borra a las 12 horas
});

module.exports = mongoose.model('Token', tokenSchema);
