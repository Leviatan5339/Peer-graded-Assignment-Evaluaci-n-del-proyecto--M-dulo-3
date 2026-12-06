var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var session = require('express-session');

var config = require('./config/config');
var passport = require('./config/passport');
var auth = require('./middleware/auth');

var indexRouter = require('./routes/index');
var sessionRouter = require('./routes/session');
var usuariosRouter = require('./routes/usuarios');
var tokenRouter = require('./routes/token');
var bicicletasRouter = require('./routes/bicicletas');
var bicicletasAPIRouter = require('./routes/api/bicicletas');
var authAPIRouter = require('./routes/api/auth');

var app = express();

// Motor de vistas
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 2 * 60 * 60 * 1000 },
  })
);
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static(path.join(__dirname, 'public')));

// El usuario logueado queda disponible en todas las vistas
app.use(function (req, res, next) {
  res.locals.usuarioActual = req.user || null;
  next();
});

// Paginas
app.use('/', indexRouter);
app.use('/', sessionRouter);
app.use('/usuarios', usuariosRouter);
app.use('/token', tokenRouter);
app.use('/bicicletas', auth.loggedIn, bicicletasRouter); // solo con sesion iniciada

// API: autenticacion y recursos protegidos con JWT
app.use('/api/auth', authAPIRouter);
app.use('/api/bicicletas', auth.validarUsuarioJWT, bicicletasAPIRouter);

// 404
app.use(function (req, res, next) {
  next(createError(404));
});

// Manejo de errores
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
