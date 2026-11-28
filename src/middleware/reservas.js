"use strict";

const {
  SALAS_PERMITIDAS,
  TURNOS_PERMITIDOS,
} = require("../servicios/reservas");

function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  next();
}

function valoresDelFormulario(body = {}) {
  return {
    estudiante: String(body.estudiante ?? "").trim(),
    email: String(body.email ?? "").trim(),
    sala: String(body.sala ?? "").trim(),
    fecha: String(body.fecha ?? "").trim(),
    turno: String(body.turno ?? "").trim(),
    personas: String(body.personas ?? "").trim(),
  };
}

function validarReserva(req, res, next) {
  const valores = valoresDelFormulario(req.body || {});
  const errores = [];

  if (!valores.estudiante) {
    errores.push("El nombre del estudiante es obligatorio.");
  }
  if (!valores.email) {
    errores.push("El email es obligatorio.");
  } else if (!valores.email.includes("@")) {
    errores.push("El email debe contener el carácter @.");
  }
  if (!SALAS_PERMITIDAS.includes(valores.sala)) {
    errores.push(
      "Elegí una sala permitida: Sala Norte, Sala Sur o Sala Multimedia.",
    );
  }
  if (!valores.fecha) {
    errores.push("La fecha es obligatoria.");
  }
  if (!TURNOS_PERMITIDOS.includes(valores.turno)) {
    errores.push("Elegí un turno permitido: Mañana, Tarde o Noche.");
  }

  const personas = Number(valores.personas);
  if (!Number.isInteger(personas) || personas < 1 || personas > 6) {
    errores.push("Personas debe ser un número entero entre 1 y 6.");
  }

  if (errores.length > 0) {
    // Acá termina la cadena: sin next() y sin crear nada.
    return res.status(400).render("reservas/nueva", {
      titulo: "Corregir la reserva",
      valores,
      errores,
    });
  }

  req.reservaValidada = {
    estudiante: valores.estudiante,
    email: valores.email,
    sala: valores.sala,
    fecha: valores.fecha,
    turno: valores.turno,
    personas,
  };
  next();
}

module.exports = { prepararAreaReservas, validarReserva };
