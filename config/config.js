// Llaves y ajustes. En produccion se deben definir como variables de entorno.
module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'jwt_red_bicicletas_dev',
  sessionSecret: process.env.SESSION_SECRET || 'session_red_bicicletas_dev',
};
