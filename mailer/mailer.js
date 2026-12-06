// Envio de emails con Nodemailer.
// - Si defines SMTP_HOST, SMTP_PORT, SMTP_USER y SMTP_PASS se usa tu servidor SMTP real.
// - Si no, se usa una cuenta de prueba de Ethereal (https://ethereal.email): el email se "envia"
//   de verdad y en la consola aparece un link de vista previa para abrirlo en el navegador.
// - Con MAIL_MODE=json (pruebas automaticas) no se envia nada, solo se genera el mensaje.
var nodemailer = require('nodemailer');

var transportPromise = null;

function crearTransporte() {
  if (process.env.MAIL_MODE === 'json') {
    return Promise.resolve(nodemailer.createTransport({ jsonTransport: true }));
  }
  if (process.env.SMTP_HOST) {
    return Promise.resolve(
      nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
    );
  }
  return nodemailer.createTestAccount().then(function (cuenta) {
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: cuenta.user, pass: cuenta.pass },
    });
  });
}

// Devuelve { ok, vista, info }. Nunca lanza error: si falla el correo, el registro sigue funcionando.
async function enviar(opciones) {
  try {
    if (!transportPromise) transportPromise = crearTransporte();
    var transporte = await transportPromise;
    var info = await transporte.sendMail(
      Object.assign({ from: process.env.MAIL_FROM || '"Red de bicicletas" <no-reply@redbicicletas.test>' }, opciones)
    );
    var vista = nodemailer.getTestMessageUrl(info) || null;
    console.log('Email enviado a ' + opciones.to + (vista ? ' | vista previa: ' + vista : ''));
    return { ok: true, vista: vista, info: info };
  } catch (e) {
    transportPromise = null;
    console.error('No se pudo enviar el email: ' + e.message);
    return { ok: false, vista: null, error: e.message };
  }
}

module.exports = { enviar: enviar };
