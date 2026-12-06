Red de bicicletas - Modulo 3 (Passport y JWT)

Servidor Express con MongoDB (Mongoose). En este modulo se agregan registro de usuarios, verificacion por email, login con Passport (sesiones), recuperacion de password y una API protegida con JWT.

Requisitos
- Node.js 18 o superior
- MongoDB local en mongodb://127.0.0.1:27017 (base "red_bicicletas")

Instalacion y ejecucion
- npm install
- npm start        servidor con node
- npm run devstart servidor con nodemon
- npm test         pruebas con Jasmine (usan la base "testdb")
El servidor queda en http://localhost:3000

Modelos
- models/usuario.js: nombre, email (unico, valido), password (encriptado con bcrypt, minimo 6), passwordResetToken, passwordResetTokenExpires y verificado (false por defecto).
- models/token.js: _userId (referencia al usuario), token y createdAt. Es el token de verificacion de cuenta (vence a las 12 horas).

Emails (mailer/mailer.js, Nodemailer)
- Email de bienvenida con el link de verificacion de cuenta (al registrarse).
- Email para recuperar el password.
- Sin configuracion usa una cuenta de prueba de Ethereal: en la consola y en la pagina aparece un link "ver email" para abrirlo en el navegador.
- Para usar tu propio SMTP define SMTP_HOST, SMTP_PORT, SMTP_USER y SMTP_PASS.

Passport (config/passport.js)
- Estrategia local (email y password), serializeUser y deserializeUser.
- Un usuario no verificado no puede iniciar sesion.

Paginas
- /usuarios/create   registro
- /login             iniciar sesion
- /logout            cerrar sesion
- /forgotPassword    pedir el link para cambiar el password
- /resetPassword/:token  crear nuevo password
- /token/confirmation/:token  verificar la cuenta (link del email)
- /bicicletas y /usuarios  solo con sesion iniciada; sin sesion se redirige a /login

API con JWT (probar con Postman: postman/red_bicicletas.postman_collection.json)
- POST /api/auth/authenticate  { "email": "...", "password": "..." }  devuelve data.token
- Las rutas /api/bicicletas (GET, create, update, delete) exigen el header x-access-token con ese token
  (tambien se acepta Authorization: Bearer <token>). Sin token o con token invalido responde 401.

Variables de entorno opcionales: JWT_SECRET, SESSION_SECRET, MONGO_URI, PORT, SMTP_*.
