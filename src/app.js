"use strict";

const path = require("node:path");
const express = require("express");
const ejsLayouts = require("express-ejs-layouts");
const morgan = require("morgan");

const { crearMiddlewareSolicitudes } = require("./middleware/solicitudes");
const middlewareReservas = require("./middleware/reservas");
const { crearControladorAplicacion } = require("./controladores/aplicacion");
const { crearControladorReservas } = require("./controladores/reservas");
const { crearRouterAplicacion } = require("./rutas/aplicacion");
const { crearRouterReservas } = require("./rutas/reservas");

// Configura el pipeline y devuelve la app. No llama a listen ni toca el arreglo.
function crearApp({ configuracion, servicio }) {
  const app = express();
  const { identificarSolicitud, medirDuracion } = crearMiddlewareSolicitudes();
  const controladorAplicacion = crearControladorAplicacion(servicio);
  const controladorReservas = crearControladorReservas(servicio);

  app.use(morgan(configuracion.formatoRegistro));
  app.use(identificarSolicitud);
  app.use(medirDuracion);

  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "..", "views"));
  app.set("layout", "layouts/main");
  app.use(ejsLayouts);

  app.use(express.static(path.join(__dirname, "..", "public")));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.use(crearRouterAplicacion(controladorAplicacion));
  app.use(
    "/reservas",
    crearRouterReservas(controladorReservas, middlewareReservas),
  );

  app.use((req, res) => {
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      detalle: `La ruta ${req.originalUrl} no existe en esta aplicación.`,
    });
  });

  return app;
}

module.exports = { crearApp };
