"use strict";

// Arranque: semilla, configuración, app y listen. Sin rutas ni validaciones.

const { leerConfiguracion } = require("./configuracion");
const { crearApp } = require("./app");
const { crearServicioReservas } = require("./servicios/reservas");

const datosIniciales = [
  {
    id: 1,
    estudiante: "Lucía Fernández",
    email: "lucia.fernandez@mail.com",
    sala: "Sala Norte",
    fecha: "2026-10-06",
    turno: "Mañana",
    personas: 2,
  },
  {
    id: 2,
    estudiante: "Martín Acosta",
    email: "martin.acosta@mail.com",
    sala: "Sala Multimedia",
    fecha: "2026-10-07",
    turno: "Tarde",
    personas: 5,
  },
  {
    id: 3,
    estudiante: "Camila Ríos",
    email: "camila.rios@mail.com",
    sala: "Sala Sur",
    fecha: "2026-10-08",
    turno: "Noche",
    personas: 4,
  },
  {
    id: 4,
    estudiante: "Diego Navarro",
    email: "diego.navarro@mail.com",
    sala: "Sala Norte",
    fecha: "2026-10-09",
    turno: "Tarde",
    personas: 1,
  },
];

try {
  const configuracion = leerConfiguracion();
  const servicio = crearServicioReservas(datosIniciales);
  const app = crearApp({ configuracion, servicio });

  app.listen(configuracion.puerto, () => {
    console.log(
      `Servidor escuchando en http://localhost:${configuracion.puerto}`,
    );
  });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
