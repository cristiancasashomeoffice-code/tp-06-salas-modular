"use strict";

const express = require("express");

// Rutas de aplicación: van antes del router de reservas.
function crearRouterAplicacion(controlador) {
  const router = express.Router();

  router.get("/", controlador.inicio);
  router.get("/estado", controlador.estado);

  return router;
}

module.exports = { crearRouterAplicacion };
