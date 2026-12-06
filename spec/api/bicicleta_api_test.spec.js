// Tests de cada operacion de la API de bicicleta (GET, POST create, POST update, DELETE)
// Todas las rutas de la API exigen un token JWT valido en el header x-access-token
var mongoose = require('mongoose');
var request = require('supertest');
var app = require('../../app');
var Bicicleta = require('../../models/bicicleta');
var jwt = require('jsonwebtoken');
var config = require('../../config/config');

var token = jwt.sign({ id: 'usuario-de-prueba' }, config.jwtSecret);

var URI_PRUEBAS = 'mongodb://127.0.0.1:27017/testdb';

describe('Bicicleta API', function () {
  beforeAll(async function () {
    await mongoose.connect(URI_PRUEBAS);
    await Bicicleta.init();
  });

  afterEach(async function () {
    await Bicicleta.deleteMany({});
  });

  afterAll(async function () {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  describe('GET /api/bicicletas', function () {
    it('devuelve status 200 y una lista vacia', async function () {
      var res = await request(app).get('/api/bicicletas').set('x-access-token', token);

      expect(res.status).toBe(200);
      expect(res.body.bicicletas.length).toBe(0);
    });

    it('devuelve las bicicletas guardadas', async function () {
      await Bicicleta.add(Bicicleta.createInstance(1, 'rojo', 'urbana', [20.9674, -89.5926]));

      var res = await request(app).get('/api/bicicletas').set('x-access-token', token);

      expect(res.status).toBe(200);
      expect(res.body.bicicletas.length).toBe(1);
      expect(res.body.bicicletas[0].color).toBe('rojo');
    });
  });

  describe('POST /api/bicicletas/create', function () {
    it('crea una bicicleta y la persiste en la base', async function () {
      var res = await request(app)
        .post('/api/bicicletas/create').set('x-access-token', token)
        .send({ code: 10, color: 'naranja', modelo: 'urbana', lat: 20.97, lng: -89.6 });

      expect(res.status).toBe(200);
      expect(res.body.bicicleta.color).toBe('naranja');

      var guardada = await Bicicleta.findByCode(10);
      expect(guardada).not.toBeNull();
      expect(guardada.ubicacion[0]).toBe(20.97);
      expect(guardada.ubicacion[1]).toBe(-89.6);
    });

    it('devuelve 409 si el code ya existe', async function () {
      await Bicicleta.add(Bicicleta.createInstance(10, 'rojo', 'urbana', [20.9674, -89.5926]));

      var res = await request(app)
        .post('/api/bicicletas/create').set('x-access-token', token)
        .send({ code: 10, color: 'azul', modelo: 'montana', lat: 20.97, lng: -89.6 });

      expect(res.status).toBe(409);
    });

    it('devuelve 400 si faltan datos', async function () {
      var res = await request(app).post('/api/bicicletas/create').set('x-access-token', token).send({ code: 11, color: 'azul' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/bicicletas/update', function () {
    it('actualiza una bicicleta existente', async function () {
      await Bicicleta.add(Bicicleta.createInstance(5, 'rojo', 'urbana', [20.9674, -89.5926]));

      var res = await request(app)
        .post('/api/bicicletas/update').set('x-access-token', token)
        .send({ code: 5, color: 'negro', modelo: 'montana', lat: 21, lng: -89 });

      expect(res.status).toBe(200);

      var actualizada = await Bicicleta.findByCode(5);
      expect(actualizada.color).toBe('negro');
      expect(actualizada.modelo).toBe('montana');
      expect(actualizada.ubicacion[0]).toBe(21);
    });

    it('devuelve 404 si la bicicleta no existe', async function () {
      var res = await request(app)
        .post('/api/bicicletas/update').set('x-access-token', token)
        .send({ code: 999, color: 'negro', modelo: 'montana', lat: 21, lng: -89 });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/bicicletas/delete', function () {
    it('elimina una bicicleta existente', async function () {
      await Bicicleta.add(Bicicleta.createInstance(7, 'rojo', 'urbana', [20.9674, -89.5926]));

      var res = await request(app).delete('/api/bicicletas/delete').set('x-access-token', token).send({ code: 7 });

      expect(res.status).toBe(204);
      expect(await Bicicleta.findByCode(7)).toBeNull();
    });

    it('devuelve 404 si la bicicleta no existe', async function () {
      var res = await request(app).delete('/api/bicicletas/delete').set('x-access-token', token).send({ code: 999 });

      expect(res.status).toBe(404);
    });
  });
});
