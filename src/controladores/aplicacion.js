"use strict";

function crearControladorAplicacion(servicio) {
  function inicio(req, res) {
    res.status(200).render("inicio", { titulo: "Inicio" });
  }

  function estado(req, res) {
    res.status(200).json({
      servicio: "activo",
      cantidad: servicio.contar(),
      cantidadReservas: servicio.contar(),
      solicitudId: res.locals.solicitudId,
    });
  }

  return { inicio, estado };
}

module.exports = { crearControladorAplicacion };
