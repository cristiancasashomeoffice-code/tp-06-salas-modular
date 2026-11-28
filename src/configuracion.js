"use strict";

// Lee el entorno una sola vez y lo convierte a valores listos para usar.
// Acá no se crea Express ni se muestra ningún secreto.

const PUERTO_PREDETERMINADO = 3000;

function leerConfiguracion(entorno = process.env) {
  let puerto = PUERTO_PREDETERMINADO;

  if (entorno.PORT !== undefined) {
    const convertido = Number(entorno.PORT);

    if (!Number.isInteger(convertido) || convertido < 1 || convertido > 65535) {
      throw new Error(
        `PORT inválido: "${entorno.PORT}". Debe ser un entero entre 1 y 65535.`,
      );
    }

    puerto = convertido;
  }

  const nodeEnv = entorno.NODE_ENV || "development";
  const formatoRegistro = nodeEnv === "production" ? "combined" : "dev";

  return { puerto, nodeEnv, formatoRegistro };
}

module.exports = { leerConfiguracion };
