// Modelo de bicicleta con Mongoose (persistencia en MongoDB)
var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var bicicletaSchema = new Schema({
  code: { type: Number, required: true, unique: true },
  color: { type: String, required: true },
  modelo: { type: String, required: true },
  // [latitud, longitud]
  ubicacion: {
    type: [Number],
    validate: {
      validator: function (v) {
        return Array.isArray(v) && v.length === 2 && v.every(function (n) { return typeof n === 'number' && !isNaN(n); });
      },
      message: 'La ubicacion debe ser [latitud, longitud]',
    },
  },
});

bicicletaSchema.methods.toString = function () {
  return 'code: ' + this.code + ' | color: ' + this.color;
};

// Crea una instancia (sin guardarla todavia)
bicicletaSchema.statics.createInstance = function (code, color, modelo, ubicacion) {
  return new this({ code: code, color: color, modelo: modelo, ubicacion: ubicacion });
};

// Devuelve todas las bicicletas
bicicletaSchema.statics.allBicis = function () {
  return this.find({});
};

// Guarda una instancia creada con createInstance
bicicletaSchema.statics.add = function (aBici) {
  return aBici.save();
};

// Busca por code (devuelve null si no existe)
bicicletaSchema.statics.findByCode = function (aCode) {
  return this.findOne({ code: aCode });
};

// Elimina por code
bicicletaSchema.statics.removeByCode = function (aCode) {
  return this.deleteOne({ code: aCode });
};

module.exports = mongoose.model('Bicicleta', bicicletaSchema);
