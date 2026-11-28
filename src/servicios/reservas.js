"use strict";

// Dueño del único arreglo de reservas. No conoce req, res, EJS ni códigos HTTP.

const SALAS_PERMITIDAS = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
const TURNOS_PERMITIDOS = ["Mañana", "Tarde", "Noche"];

function crearServicioReservas(datosIniciales = []) {
  const reservas = datosIniciales.map((reserva) => ({ ...reserva }));
  let proximoId =
    reservas.reduce((maximo, reserva) => Math.max(maximo, reserva.id), 0) + 1;

  return {
    listar() {
      return reservas;
    },

    buscarPorId(id) {
      return reservas.find((reserva) => reserva.id === id) || null;
    },

    contar() {
      return reservas.length;
    },

    crear(datos) {
      const reserva = { id: proximoId, ...datos };
      proximoId += 1;
      reservas.push(reserva);
      return reserva;
    },
  };
}

module.exports = { crearServicioReservas, SALAS_PERMITIDAS, TURNOS_PERMITIDOS };
