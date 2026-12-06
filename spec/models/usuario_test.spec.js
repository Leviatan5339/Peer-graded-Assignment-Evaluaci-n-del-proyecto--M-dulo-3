// Tests del modelo Usuario y Token con persistencia real en MongoDB
var mongoose = require('mongoose');
var Usuario = require('../../models/usuario');
var Token = require('../../models/token');

var URI_PRUEBAS = 'mongodb://127.0.0.1:27017/testdb';

describe('Testing Usuarios (modelo con persistencia)', function () {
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

  it('guarda el usuario con verificado en false por defecto', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1' });
    expect(u.verificado).toBe(false);
    expect(u.passwordResetToken).toBeUndefined();
  });

  it('guarda el password encriptado y valida el correcto y el incorrecto', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1' });
    expect(u.password).not.toBe('secreto1');
    expect(u.validPassword('secreto1')).toBe(true);
    expect(u.validPassword('otro-password')).toBe(false);
  });

  it('rechaza un email invalido', async function () {
    var error;
    try {
      await Usuario.create({ nombre: 'Ana', email: 'esto-no-es-email', password: 'secreto1' });
    } catch (e) {
      error = e;
    }
    expect(error).toBeDefined();
    expect(error.name).toBe('ValidationError');
    expect(error.errors.email).toBeDefined();
  });

  it('rechaza un password de menos de 6 caracteres', async function () {
    var error;
    try {
      await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: '123' });
    } catch (e) {
      error = e;
    }
    expect(error).toBeDefined();
    expect(error.errors.password).toBeDefined();
  });

  it('no permite dos usuarios con el mismo email', async function () {
    await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1' });
    var error;
    try {
      await Usuario.create({ nombre: 'Otra', email: 'ANA@correo.com', password: 'secreto2' });
    } catch (e) {
      error = e;
    }
    expect(error).toBeDefined();
    expect(error.code).toBe(11000);
  });

  it('enviarEmailBienvenida crea el Token del usuario y genera el email con el link de verificacion', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1' });
    var resultado = await u.enviarEmailBienvenida('localhost:3000');

    var token = await Token.findOne({ _userId: u._id });
    expect(token).not.toBeNull();
    expect(token.token.length).toBeGreaterThan(10);
    expect(token.createdAt).toBeDefined();

    expect(resultado.correo.ok).toBe(true);
    expect(resultado.link).toBe('http://localhost:3000/token/confirmation/' + token.token);
    expect(resultado.correo.info.message).toContain('/token/confirmation/' + token.token);
  });

  it('enviarEmailResetPassword guarda passwordResetToken y su vencimiento', async function () {
    var u = await Usuario.create({ nombre: 'Ana', email: 'ana@correo.com', password: 'secreto1' });
    await u.enviarEmailResetPassword('localhost:3000');

    var guardado = await Usuario.findById(u._id);
    expect(guardado.passwordResetToken).toBeDefined();
    expect(guardado.passwordResetTokenExpires.getTime()).toBeGreaterThan(Date.now());
  });
});
