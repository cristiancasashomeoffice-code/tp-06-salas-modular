"use strict";

const express = require("express");

// Caminos relativos al montaje /reservas. Acá no se decide qué responden.
function crearRouterReservas(controlador, middlewareReservas) {
  const router = express.Router();

  router.use(middlewareReservas.prepararAreaReservas);

  router.get("/", controlador.lista);
  router.get("/nueva", controlador.nueva);
  router.get("/:id", controlador.detalle);
  router.post("/", middlewareReservas.validarReserva, controlador.crear);

  return router;
}

module.exports = { crearRouterReservas };
