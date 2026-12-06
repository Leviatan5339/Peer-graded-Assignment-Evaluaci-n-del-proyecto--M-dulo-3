var Bicicleta = require('../models/bicicleta');

exports.bicicleta_list = async function (req, res, next) {
  try {
    var bicis = await Bicicleta.allBicis();
    res.render('bicicletas/index', { bicis: bicis });
  } catch (e) {
    next(e);
  }
};

exports.bicicleta_create_get = function (req, res) {
  res.render('bicicletas/create');
};

exports.bicicleta_create_post = async function (req, res, next) {
  try {
    var bici = Bicicleta.createInstance(req.body.code, req.body.color, req.body.modelo, [
      parseFloat(req.body.lat),
      parseFloat(req.body.lng),
    ]);
    await Bicicleta.add(bici);
    res.redirect('/bicicletas');
  } catch (e) {
    next(e);
  }
};

exports.bicicleta_update_get = async function (req, res, next) {
  try {
    var bici = await Bicicleta.findByCode(req.params.code);
    if (!bici) return res.redirect('/bicicletas');
    res.render('bicicletas/update', { bici: bici });
  } catch (e) {
    next(e);
  }
};

exports.bicicleta_update_post = async function (req, res, next) {
  try {
    var bici = await Bicicleta.findByCode(req.params.code);
    if (!bici) return res.redirect('/bicicletas');
    bici.color = req.body.color;
    bici.modelo = req.body.modelo;
    bici.ubicacion = [parseFloat(req.body.lat), parseFloat(req.body.lng)];
    await bici.save();
    res.redirect('/bicicletas');
  } catch (e) {
    next(e);
  }
};

exports.bicicleta_delete_post = async function (req, res, next) {
  try {
    await Bicicleta.removeByCode(req.body.code);
    res.redirect('/bicicletas');
  } catch (e) {
    next(e);
  }
};
