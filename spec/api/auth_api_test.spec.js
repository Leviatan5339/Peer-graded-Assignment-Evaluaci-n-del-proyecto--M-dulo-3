// Tests de la autenticacion de la API con JWT
var mongoose = require('mongoose');
var request = require('supertest');
var jwt = require('jsonwebtoken');
var app = require('../../app');
var config = require('../../config/config');
var Usuario = require('../../models/usuario');

var URI_PRUEBAS = 'mongodb://127.0.0.1:27017/testdb';

describe('API de autenticacion (JWT)', function () {
  beforeAll(async function () {
    await mongoose.connect(URI_PRUEBAS);
    await Usuario.init();
  });

  beforeEach(async function () {
    await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1', verificado: true });
    await Usuario.create({ nombre: 'Beto', email: 'beto@correo.com', password: 'secreto2', verificado: false });
  });

  afterEach(async function () {
    await Usuario.deleteMany({});
  });

  afterAll(async function () {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('con credenciales correctas devuelve un token JWT valido', async function () {
    var res = await request(app).post('/api/auth/authenticate').send({ email: 'ana@correo.com', password: 'secreto1' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    var decodificado = jwt.verify(res.body.data.token, config.jwtSecret);
    expect(decodificado.email).toBe('ana@correo.com');
  });

  it('con password incorrecto devuelve 401', async function () {
    var res = await request(app).post('/api/auth/authenticate').send({ email: 'ana@correo.com', password: 'malo' });

    expect(res.status).toBe(401);
    expect(res.body.data).toBeNull();
  });

  it('con un email que no existe devuelve 401', async function () {
    var res = await request(app).post('/api/auth/authenticate').send({ email: 'nadie@correo.com', password: 'secreto1' });

    expect(res.status).toBe(401);
  });

  it('con una cuenta no verificada devuelve 401', async function () {
    var res = await request(app).post('/api/auth/authenticate').send({ email: 'beto@correo.com', password: 'secreto2' });

    expect(res.status).toBe(401);
    expect(res.body.message).toContain('verificada');
  });

  it('con el token obtenido se accede a las bicicletas', async function () {
    var login = await request(app).post('/api/auth/authenticate').send({ email: 'ana@correo.com', password: 'secreto1' });
    var res = await request(app).get('/api/bicicletas').set('x-access-token', login.body.data.token);

    expect(res.status).toBe(200);
    expect(res.body.bicicletas).toBeDefined();
  });

  it('sin token las bicicletas devuelven error 401', async function () {
    var res = await request(app).get('/api/bicicletas');

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  it('con un token falso devuelve error 401', async function () {
    var res = await request(app).get('/api/bicicletas').set('x-access-token', 'token.falso.123');

    expect(res.status).toBe(401);
  });
});
