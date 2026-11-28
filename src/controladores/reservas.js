"use strict";

function crearControladorReservas(servicio) {
  const formularioVacio = {
    estudiante: "",
    email: "",
    sala: "",
    fecha: "",
    turno: "",
    personas: "",
  };

  function lista(req, res) {
    res.status(200).render("reservas/lista", {
      titulo: "Listado de reservas",
      reservas: servicio.listar(),
    });
  }

  function nueva(req, res) {
    res.status(200).render("reservas/nueva", {
      titulo: "Nueva reserva",
      valores: formularioVacio,
      errores: [],
    });
  }

  function detalle(req, res) {
    const reserva = servicio.buscarPorId(Number(req.params.id));

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        detalle: `No existe una reserva con id ${req.params.id}.`,
      });
    }

    res.status(200).render("reservas/detalle", {
      titulo: `Reserva N° ${reserva.id}`,
      reserva,
    });
  }

  function crear(req, res) {
    servicio.crear(req.reservaValidada);
    res.redirect(302, "/reservas");
  }

  return { lista, nueva, detalle, crear };
}

module.exports = { crearControladorReservas };
