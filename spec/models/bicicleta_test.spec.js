// Tests del modelo Bicicleta con persistencia real en MongoDB (base de pruebas "testdb")
var mongoose = require('mongoose');
var Bicicleta = require('../../models/bicicleta');

var URI_PRUEBAS = 'mongodb://127.0.0.1:27017/testdb';

describe('Testing Bicicletas (modelo con persistencia)', function () {
  beforeAll(async function () {
    await mongoose.connect(URI_PRUEBAS);
    await Bicicleta.init(); // asegura los indices (code unico)
  });

  afterEach(async function () {
    await Bicicleta.deleteMany({});
  });

  afterAll(async function () {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  describe('Bicicleta.createInstance', function () {
    it('crea una instancia de Bicicleta', function () {
      var bici = Bicicleta.createInstance(1, 'verde', 'urbana', [20.9674, -89.5926]);

      expect(bici.code).toBe(1);
      expect(bici.color).toBe('verde');
      expect(bici.modelo).toBe('urbana');
      expect(bici.ubicacion[0]).toBe(20.9674);
      expect(bici.ubicacion[1]).toBe(-89.5926);
    });
  });

  describe('Bicicleta.allBicis', function () {
    it('comienza vacia', async function () {
      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toBe(0);
    });
  });

  describe('Bicicleta.add', function () {
    it('agrega solo una bicicleta', async function () {
      var bici = Bicicleta.createInstance(1, 'verde', 'urbana', [20.9674, -89.5926]);
      await Bicicleta.add(bici);

      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toBe(1);
      expect(bicis[0].code).toBe(bici.code);
    });

    it('no permite dos bicicletas con el mismo code', async function () {
      await Bicicleta.add(Bicicleta.createInstance(1, 'verde', 'urbana', [20.9674, -89.5926]));

      var error;
      try {
        await Bicicleta.add(Bicicleta.createInstance(1, 'rojo', 'montana', [20.97, -89.6]));
      } catch (e) {
        error = e;
      }
      expect(error).toBeDefined();
      expect(error.code).toBe(11000);
    });
  });

  describe('Bicicleta.findByCode', function () {
    it('devuelve la bicicleta con el code buscado', async function () {
      await Bicicleta.add(Bicicleta.createInstance(1, 'verde', 'urbana', [20.9674, -89.5926]));
      await Bicicleta.add(Bicicleta.createInstance(2, 'rojo', 'montana', [20.9731, -89.6012]));

      var buscada = await Bicicleta.findByCode(1);
      expect(buscada.code).toBe(1);
      expect(buscada.color).toBe('verde');
      expect(buscada.modelo).toBe('urbana');
    });

    it('devuelve null si no existe', async function () {
      var buscada = await Bicicleta.findByCode(99);
      expect(buscada).toBeNull();
    });
  });

  describe('Bicicleta.removeByCode', function () {
    it('elimina la bicicleta indicada', async function () {
      await Bicicleta.add(Bicicleta.createInstance(1, 'verde', 'urbana', [20.9674, -89.5926]));
      await Bicicleta.add(Bicicleta.createInstance(2, 'rojo', 'montana', [20.9731, -89.6012]));

      var resultado = await Bicicleta.removeByCode(1);
      expect(resultado.deletedCount).toBe(1);

      var bicis = await Bicicleta.allBicis();
      expect(bicis.length).toBe(1);
      expect(bicis[0].code).toBe(2);
    });
  });
});
