// Tests del acceso web: login, sesion, verificacion de cuenta y recupero de password
var mongoose = require('mongoose');
var request = require('supertest');
var app = require('../../app');
var Usuario = require('../../models/usuario');
var Token = require('../../models/token');

var URI_PRUEBAS = 'mongodb://127.0.0.1:27017/testdb';

describe('Acceso web (Passport)', function () {
  beforeAll(async function () {
    await mongoose.connect(URI_PRUEBAS);
    await Usuario.init();
  });

  afterEach(async function () {
    await Usuario.deleteMany({});
    await Token.deleteMany({});
  });

  afterAll(async function () {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it('sin sesion, /bicicletas redirige al login', async function () {
    var res = await request(app).get('/bicicletas');

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  it('sin sesion, /usuarios redirige al login', async function () {
    var res = await request(app).get('/usuarios');

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  it('login con credenciales incorrectas muestra error y no inicia sesion', async function () {
    await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1', verificado: true });

    var res = await request(app).post('/login').type('form').send({ email: 'ana@correo.com', password: 'incorrecto' });

    expect(res.status).toBe(401);
    expect(res.text).toContain('Password incorrecto');
  });

  it('login con credenciales correctas inicia sesion y permite entrar a /bicicletas', async function () {
    await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1', verificado: true });
    var agente = request.agent(app);

    var login = await agente.post('/login').type('form').send({ email: 'ana@correo.com', password: 'secreto1' });
    expect(login.status).toBe(302);
    expect(login.headers.location).toBe('/bicicletas');

    var res = await agente.get('/bicicletas');
    expect(res.status).toBe(200);
  });

  it('un usuario sin verificar no puede iniciar sesion', async function () {
    await Usuario.create({ nombre: 'Beto', email: 'beto@correo.com', password: 'secreto2' });

    var res = await request(app).post('/login').type('form').send({ email: 'beto@correo.com', password: 'secreto2' });

    expect(res.status).toBe(401);
    expect(res.text).toContain('no esta verificada');
  });

  it('el link del email de bienvenida verifica la cuenta', async function () {
    var u = await Usuario.create({ nombre: 'Beto', email: 'beto@correo.com', password: 'secreto2' });
    var resultado = await u.enviarEmailBienvenida('localhost:3000');

    var res = await request(app).get('/token/confirmation/' + resultado.token.token);
    expect(res.status).toBe(302);

    var actualizado = await Usuario.findById(u._id);
    expect(actualizado.verificado).toBe(true);
  });

  it('registrarse crea el usuario sin verificar y manda el email de bienvenida', async function () {
    var res = await request(app)
      .post('/usuarios/create')
      .type('form')
      .send({ nombre: 'Carla', email: 'carla@correo.com', password: 'secreto3', confirm_password: 'secreto3' });

    expect(res.status).toBe(200);
    var u = await Usuario.findOne({ email: 'carla@correo.com' });
    expect(u).not.toBeNull();
    expect(u.verificado).toBe(false);
    expect(await Token.countDocuments({ _userId: u._id })).toBe(1);
  });

  it('recuperar password: el link permite cambiarlo y despues se entra con el nuevo', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1', verificado: true });

    var pedido = await request(app).post('/forgotPassword').type('form').send({ email: 'ana@correo.com' });
    expect(pedido.status).toBe(200);

    var conToken = await Usuario.findById(u._id);
    var cambio = await request(app)
      .post('/resetPassword/' + conToken.passwordResetToken)
      .type('form')
      .send({ password: 'nuevoPass1', confirm_password: 'nuevoPass1' });
    expect(cambio.status).toBe(302);

    var login = await request(app).post('/login').type('form').send({ email: 'ana@correo.com', password: 'nuevoPass1' });
    expect(login.status).toBe(302);
    expect(login.headers.location).toBe('/bicicletas');
  });
});
