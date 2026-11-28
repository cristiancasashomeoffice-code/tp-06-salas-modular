"use strict";

// ID consecutivo y medición hasta finish. El contador queda encerrado acá.

function crearMiddlewareSolicitudes() {
  let contadorSolicitudes = 0;

  function identificarSolicitud(req, res, next) {
    contadorSolicitudes += 1;
    res.locals.solicitudId = `BIB-${String(contadorSolicitudes).padStart(4, "0")}`;
    res.locals.servicio = "activo";
    next();
  }

  function medirDuracion(req, res, next) {
    const inicio = process.hrtime.bigint();

    res.on("finish", () => {
      const milisegundos = Number(process.hrtime.bigint() - inicio) / 1e6;
      console.log(
        `[${res.locals.solicitudId}] ${req.method} ${req.originalUrl} ` +
          `-> ${res.statusCode} (${milisegundos.toFixed(2)} ms)`,
      );
    });

    next();
  }

  return { identificarSolicitud, medirDuracion };
}

module.exports = { crearMiddlewareSolicitudes };
