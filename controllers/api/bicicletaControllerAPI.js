var Bicicleta = require('../../models/bicicleta');

function esErrorDeDatos(e) {
  return e && (e.name === 'ValidationError' || e.name === 'CastError');
}

// GET /api/bicicletas
exports.bicicleta_list = async function (req, res) {
  try {
    var bicis = await Bicicleta.allBicis();
    res.status(200).json({ bicicletas: bicis });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

// POST /api/bicicletas/create
exports.bicicleta_create = async function (req, res) {
  try {
    var bici = Bicicleta.createInstance(req.body.code, req.body.color, req.body.modelo, [
      parseFloat(req.body.lat),
      parseFloat(req.body.lng),
    ]);
    await Bicicleta.add(bici);
    res.status(200).json({ bicicleta: bici });
  } catch (e) {
    if (e && e.code === 11000) {
      return res.status(409).json({ error: 'Ya existe una bicicleta con ese code' });
    }
    if (esErrorDeDatos(e)) {
      return res.status(400).json({ error: e.message });
    }
    res.status(500).json({ error: e.message });
  }
};

// POST /api/bicicletas/update
exports.bicicleta_update = async function (req, res) {
  try {
    var bici = await Bicicleta.findByCode(req.body.code);
    if (!bici) {
      return res.status(404).json({ error: 'No existe una bicicleta con el code ' + req.body.code });
    }
    bici.color = req.body.color;
    bici.modelo = req.body.modelo;
    bici.ubicacion = [parseFloat(req.body.lat), parseFloat(req.body.lng)];
    await bici.save();
    res.status(200).json({ bicicleta: bici });
  } catch (e) {
    if (esErrorDeDatos(e)) {
      return res.status(400).json({ error: e.message });
    }
    res.status(500).json({ error: e.message });
  }
};

// DELETE /api/bicicletas/delete
exports.bicicleta_delete = async function (req, res) {
  try {
    var resultado = await Bicicleta.removeByCode(req.body.code);
    if (resultado.deletedCount === 0) {
      return res.status(404).json({ error: 'No existe una bicicleta con el code ' + req.body.code });
    }
    res.status(204).send();
  } catch (e) {
    if (esErrorDeDatos(e)) {
      return res.status(400).json({ error: e.message });
    }
    res.status(500).json({ error: e.message });
  }
};
