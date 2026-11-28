# Trabajo práctico 06

Refactorización modular de reservas de salas de estudio. Individual, CommonJS, sin base de datos.

## Proyecto de partida y cambios

El punto de partida es una copia del TP05 de la misma persona. El TP05 quedó intacto: sigue en su carpeta con su commit `99f5057`. Acá no se copiaron `node_modules` ni `.git`; las dependencias se reinstalaron con `npm install` y este repo arranca con historial nuevo.

Antes de mover código se corrió la matriz completa sobre la copia, que era idéntica al TP05. No había nada que reparar: la línea de base estaba completa y respondía igual en los diez casos. Los resultados están en la sección [Matriz antes/después](#matriz-antesdespués).

Los datos iniciales son los mismos cuatro del TP05: Lucía Fernández, Martín Acosta, Camila Ríos y Diego Navarro, con sus salas, fechas, turnos y cantidades. Las vistas, el layout, el título y los mensajes de error se conservan.

**Cambio de estilos autorizado:** el enunciado base pide conservar el CSS del TP05, pero el docente autorizó usar Tailwind. Las vistas ahora usan utilidades de Tailwind v4 y `public/css/estilos.css` se genera desde `src/styles/entrada.css` con `npm run build:css`. Ese archivo se versiona para que `GET /css/estilos.css` siga respondiendo 200 con `express.static`. La navegación, los estados HTTP y los datos no cambiaron; lo único distinto es el origen del CSS.

## Instalación y ejecución

Probado con Node 24.19.0 y npm 11.17.0.

```bash
npm install
npm start
```

Sin variables de entorno el servidor escucha en `http://localhost:3000`. Otros comandos:

```bash
npm run build:css   # regenera public/css/estilos.css desde Tailwind
npm run format      # Prettier sobre src
npm run check       # prettier --check src && eslint src
npm run start:local # usa .env local, requiere el archivo
```

`start:local` necesita un `.env` en la carpeta; `npm start` funciona sin él porque `configuracion.js` tiene valores por defecto.

## Configuración del entorno

`.env.example` se versiona con valores no secretos:

```ini
PORT=3000
NODE_ENV=development
```

`configuracion.js` lee `process.env` una sola vez al arrancar. Si `PORT` no existe, usa 3000. Si existe, lo convierte con `Number` y exige un entero entre 1 y 65535; cualquier otro valor tira un error claro y el proceso termina con código 1. Ejemplo real:

```
PORT inválido: "abc". Debe ser un entero entre 1 y 65535.
```

`NODE_ENV=production` cambia Morgan a `combined`; en cualquier otro caso usa `dev`. Esto sólo cambia el formato del registro, no las rutas ni las respuestas.

Casos probados:

| Entrada | Resultado observado |
|---|---|
| Sin `PORT` | Arranca en 3000 |
| `PORT=3215` | Responde 200 en ese puerto |
| `PORT=abc` | No inicia; mensaje explícito; exit 1 |
| `PORT=0` | No inicia; mensaje explícito; exit 1 |
| `PORT=70000` | No inicia; mensaje explícito; exit 1 |
| `PORT=3000.5` | No inicia; mensaje explícito; exit 1 |
| `NODE_ENV=production` | Morgan escribe `::1 - - [28/Nov/2026:...] "GET / HTTP/1.1" 200 ...` |
| `.env` local con `PORT=3217` y `npm run start:local` | Responde 200 |

El `.env` usado en esa última prueba se borró después. Nunca se versionó.

## Mapa de módulos y dependencias

📁 CARPETAS
─────────────────────────────
public/
public/css/
src/
src/controladores/
src/middleware/
src/rutas/
src/servicios/
src/styles/
views/
views/layouts/
views/reservas/

📄 ARCHIVOS
─────────────────────────────
.env.example
.gitignore
eslint.config.js
package.json
package-lock.json
README.md
src/index.js
src/app.js
src/configuracion.js
src/rutas/aplicacion.js ← agregado: rutas de `/` y `/estado`
src/rutas/reservas.js
src/controladores/aplicacion.js ← agregado: render de inicio y JSON de estado
src/controladores/reservas.js
src/servicios/reservas.js
src/middleware/solicitudes.js
src/middleware/reservas.js
src/styles/entrada.css ← fuente de Tailwind
public/css/estilos.css ← generado, se sirve como estático
views/layouts/main.ejs
views/inicio.ejs
views/no-encontrado.ejs
views/reservas/lista.ejs
views/reservas/detalle.ejs
views/reservas/nueva.ejs

Los dos módulos marcados como agregados no están en el árbol del enunciado. Se agregaron para que `app.js` no renderice ni responda JSON, y se listan acá para que el mapa sea inequívoco.

| Módulo | Hace | No hace |
|---|---|---|
| `index.js` | Crea la semilla, llama a `leerConfiguracion`, construye el servicio y la app, hace `listen` | Declarar rutas ni validar formularios |
| `configuracion.js` | Convierte `PORT` y elige el formato de Morgan | Crear Express ni mostrar secretos |
| `app.js` | Configura vistas y pipeline, monta rutas y el 404 final | Llamar `listen` ni tocar el arreglo |
| `rutas/aplicacion.js` | Asocia `/` y `/estado` con su controlador | Duplicar lógica de respuesta |
| `rutas/reservas.js` | Asocia `/`, `/nueva`, `/:id` y `POST /` con middleware y controlador | Repetir `/reservas` en los caminos |
| `controladores/*.js` | Leen parámetros, renderizan, envían JSON, redirigen | Guardar datos ni declarar `listen` |
| `servicios/reservas.js` | Lista, busca, cuenta y crea reservas en memoria | Usar `req`, `res`, EJS o códigos HTTP |
| `middleware/solicitudes.js` | ID `BIB-xxxx` y medición hasta `finish` | Responder directamente |
| `middleware/reservas.js` | Sección del área y validación del POST | Continuar después de responder 400 |

Flujo de dependencias:

```
index.js ──> configuracion.js
        ──> servicios/reservas.js  (una sola instancia)
        ──> app.js ──> middleware/*
                 ──> controladores/* ──> servicio
                 ──> rutas/* ──> controladores/*
```

El servicio no usa `res` porque no tiene que responder: sólo devuelve datos o guarda un registro. El controlador es el que decide el código HTTP, renderiza la vista o redirige. El router declara caminos relativos porque se monta con `app.use('/reservas', router)`; escribir `/reservas/nueva` adentro duplicaría el prefijo.

El único arreglo de reservas vive en `crearServicioReservas()`. Listado, detalle, `/estado` y creación consultan esa misma instancia. Al reiniciar, `index.js` vuelve a pasar la semilla y las altas desaparecen.

## Pipeline y contrato de rutas

Orden conservado:

```
Morgan -> identificarSolicitud -> medirDuracion -> layouts -> static
       -> urlencoded -> json -> rutas de aplicación -> router /reservas -> 404
```

Morgan va antes que `static`, así que los archivos estáticos exitosos también quedan registrados. El formato sale de `configuracion.formatoRegistro` (`dev` o `combined`). La medición usa `res.on('finish')` e imprime ID, método, `req.originalUrl`, `res.statusCode` y milisegundos.

| Método | Ruta | Respuesta |
|---|---|---|
| GET | `/` | 200, inicio con enlaces |
| GET | `/estado` | 200, JSON con `servicio`, `cantidad` y `solicitudId` |
| GET | `/reservas` | 200, listado |
| GET | `/reservas/nueva` | 200, formulario |
| GET | `/reservas/:id` | 200 o 404 HTML |
| POST | `/reservas` | 302 válido, 400 inválido |
| GET | `/css/estilos.css` | 200, CSS generado por Tailwind |
| cualquier otra URL | | 404 HTML del middleware final |

`/nueva` se declara antes que `/:id`. El parser `express.urlencoded` corre antes del validador. En el error, `validarReserva` responde 400 sin `next()`; en el éxito prepara `req.reservaValidada` y el controlador guarda y redirige.

## Matriz antes/después

"Antes" se midió sobre la copia del TP05, en puerto 3213, antes de modularizar. "Después" se midió sobre el TP06 modular, en puerto 3214. Ambos con la misma semilla de cuatro reservas.

| Caso | Antes | Después | Evidencia observada |
|---|---|---|---|
| `GET /` | 200 | 200 | Inicio con navegación e ID visible |
| `GET /estado` | 200 | 200 | JSON `cantidad: 4`, `solicitudId: BIB-0001` |
| `GET /reservas` | 200 | 200 | Cuatro tarjetas y enlaces |
| `GET /reservas/nueva` | 200 | 200 | Seis campos con `label` |
| `GET /reservas/1` | 200 | 200 | Detalle con todos los datos |
| `GET /reservas/9999` | 404 | 404 | Vista HTML, servidor sigue vivo |
| `POST` vacío | 400 | 400 | `role="alert"`, sin alta |
| `POST` sala no permitida | 400 | 400 | Sin alta |
| `POST` email sin `@` | 400 | 400 | Sin alta |
| `POST` personas 0 o 7 | 400 | 400 | Sin alta |
| `POST` válido | 302 → 200 | 302 → 200 | Quinta tarjeta y `cantidad: 5` |
| `GET /css/estilos.css` | 200 | 200 | Recurso servido |
| `GET /url-inexistente` | 404 | 404 | Vista final |
| Reinicio | 200 | 200 | Vuelven las cuatro iniciales |
| Puerto alternativo | — | 200 | `PORT=3215` |
| Puerto inválido | — | No inicia | Mensaje explícito |

Los dos casos de config no tenían equivalente en TP05; por eso figura el guion.

Morgan y la medición propia registraron 200, 302, 400 y 404 antes y después. Ejemplo del registro propio:

```
[BIB-0018] POST /reservas -> 400 (4.31 ms)
[BIB-0019] GET /reservas/1 -> 200 (4.34 ms)
```

## Formato y análisis estático

Scripts declarados en `package.json`:

```json
{
  "start": "node src/index.js",
  "start:local": "node --env-file=.env src/index.js",
  "build:css": "tailwindcss -i ./src/styles/entrada.css -o ./public/css/estilos.css --minify",
  "format": "prettier --write src",
  "format:check": "prettier --check src",
  "lint": "eslint src",
  "check": "npm run format:check && npm run lint"
}
```

`eslint.config.js` usa flat config en CommonJS con `@eslint/js` y declara los globals de Node. ESLint apunta sólo a `src/**/*.js`; las vistas EJS y el CSS generado no se lintean.

Comandos ejecutados y resultado:

| Comando | Resultado |
|---|---|
| `npm install` | 119 paquetes instalados, `package-lock.json` actualizado |
| `npm run build:css` | Tailwind v4.3.5, CSS generado en `public/css/estilos.css` |
| `npm run format` | 10 archivos de `src` formateados, CSS sin cambios |
| `npm run check` | Prettier OK y ESLint sin errores |
| Matrices HTTP | 15 casos + 6 comprobaciones de contenido, 0 fallos antes y después |
| Pruebas de entorno | puertos válidos e inválidos, `combined`, `start:local`, todos OK |

Esto es análisis estático y pruebas manuales locales. No hay tests automatizados, como pide el fuera de alcance.

## Persistencia temporal y límites

Las reservas están en un array dentro del servicio. No hay MongoDB, Mongoose, archivos de reservas, API nueva, autenticación, autorización, middleware centralizado de errores ni pruebas automáticas. Los IDs se asignan con `proximoId` y suben aunque se borre una reserva.

Al matar el proceso y correr `npm start` de nuevo, `index.js` pasa otra vez los cuatro datos iniciales y el contador vuelve a empezar. Lo que se creó durante la sesión anterior se pierde. Eso es lo esperado.
