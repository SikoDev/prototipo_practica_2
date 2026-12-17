# Prototipo de gestión de prácticas

Aplicación web para el seguimiento de prácticas: inscripciones, consultas, reuniones y acuerdos.

| Parte | Tecnologías |
|---|---|
| `frontend/` | React 19, TypeScript, Vite, Tailwind CSS 4, React Router |
| `backend/` | Node.js, Express 5, TypeScript, Prisma 7, Better Auth |
| Base de datos | PostgreSQL 15 o superior |
| `modelos/` | Modelo entidad-relación (MER) y modelo relacional (MR) |

---

## Cómo funciona

El frontend y el backend se compilan por separado, pero en producción **un solo proceso Node** sirve todo en un solo puerto:

```
Navegador ──► Express (:3000) ──┬── /api/*   → API y autenticación (Better Auth) ──► PostgreSQL
                                └── /*       → frontend/dist (React compilado)
```

- Express sirve `frontend/dist` solo si existe. Si no existe, sirve únicamente la API.
- Las rutas de React (`/login`, `/register`, `/dashboard`, `/historial`, `/estudiantes`) siempre reciben `index.html`, y React Router muestra la página que corresponde.
- Una ruta `/api` que no existe responde un 404 en JSON, nunca el HTML del frontend.
- Como la página y la API salen del mismo origen, las cookies de sesión funcionan sin configurar CORS.

En **desarrollo** hay dos procesos: Vite (frontend, con recarga automática) y Express (API). Vite reenvía `/api` a Express, así que el código del frontend es el mismo en los dos entornos.

---

## Desarrollo local

Requisitos: Node.js 22.12 o superior y PostgreSQL 15 o superior, con una base de datos creada.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env          # completa DATABASE_URL y BETTER_AUTH_SECRET
npx prisma migrate dev        # crea las tablas en la base de datos
npm run prisma:generate       # genera el cliente de Prisma
npm run dev                   # API en http://localhost:3000

# 2. Frontend (en otra terminal)
cd frontend
npm install
npm run dev                   # abre la URL que muestra Vite (normalmente http://localhost:5173)
```

Al arrancar, el backend crea los roles del sistema si no existen (`coordinador_practica`, `profesor_practica`, `jefatura_carrera`).

### Datos de prueba

Al arrancar, si la base de datos no tiene inscripciones, el servidor carga los datos de prueba automáticamente (también en producción). Si ya hay datos, no hace nada. Para cargarlos a mano sin reiniciar el servidor:

```bash
cd backend
npm run seed                  # en producción, después de compilar: node dist/seed.js
```

Crea carreras (ICInf, IECI), Práctica 1 y 2, los semestres 2025-2, 2026-1 y 2026-2 (activo), 12 estudiantes, sus inscripciones con profesores guía, y consultas, reuniones y acuerdos. Se puede ejecutar más de una vez sin duplicar datos. Los datos están en `backend/src/config/datos-prueba.ts`.

Todos los usuarios tienen la contraseña `Prototipo2026`:

| Correo | Rol | Qué ve en el historial |
|---|---|---|
| `coordinacion@ubiobio.cl` | Coordinador/a de práctica | Todo |
| `jefatura@ubiobio.cl` | Jefatura de carrera | Todo, solo lectura |
| `andrea.contreras@ubiobio.cl` | Profesor/a de práctica | Solo los estudiantes que guía |
| `marcelo.rivas@ubiobio.cl` | Profesor/a de práctica | Solo los estudiantes que guía |
| `paula.sepulveda@ubiobio.cl` | Profesor/a de práctica | Solo los estudiantes que guía |

Un profesor que se registra desde la página de registro no guía a ningún estudiante, así que su historial aparece vacío.

---

## Despliegue en producción

Pasos para desplegar en un servidor Linux (los comandos son para Ubuntu 24.04). Todos los comandos de `npm` del backend se ejecutan **desde la carpeta `backend/`**, para que encuentre su `.env`.

En los comandos, reemplaza:

- `/srv/prototipo` por la carpeta donde clonarás el proyecto.
- `CLAVE_SEGURA` por una contraseña real para la base de datos.
- `http://IP_DEL_SERVIDOR:3000` por la URL pública con la que se abrirá la aplicación.

### Paso 1: Instalar los requisitos

```bash
sudo apt update
sudo apt install -y git postgresql

# Node.js 26 (LTS, la versión usada en desarrollo) desde NodeSource
curl -fsSL https://deb.nodesource.com/setup_26.x | sudo -E bash -
sudo apt install -y nodejs

# PM2: mantiene la aplicación en ejecución y la reinicia si se cae o si se reinicia el servidor
sudo npm install -g pm2

# Comprobar versiones (Node >= 22.12, PostgreSQL >= 15)
node -v
psql --version
```

### Paso 2: Crear la base de datos

```bash
sudo -u postgres psql
```

Dentro de `psql`:

```sql
CREATE USER prototipo WITH PASSWORD 'CLAVE_SEGURA';
CREATE DATABASE prototipo_practica_2 OWNER prototipo;
\q
```

### Paso 3: Clonar el proyecto

```bash
sudo mkdir -p /srv/prototipo
sudo chown $USER:$USER /srv/prototipo
git clone <URL_DEL_REPOSITORIO> /srv/prototipo
```

### Paso 4: Configurar las variables de entorno

```bash
cd /srv/prototipo/backend
cp .env.example .env

# Genera un secreto aleatorio para Better Auth y cópialo
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

nano .env
```

Deja el `.env` así:

```env
DATABASE_URL="postgresql://prototipo:CLAVE_SEGURA@localhost:5432/prototipo_practica_2"
PORT=3000

BETTER_AUTH_SECRET="<el secreto que generaste>"
BETTER_AUTH_URL="http://IP_DEL_SERVIDOR:3000"
```

| Variable | Detalle |
|---|---|
| `BETTER_AUTH_URL` | **Obligatoria en producción.** Es la URL exacta que escribe el usuario en el navegador, sin `/` al final. Si no coincide, el login responde *Invalid origin*. |
| `BETTER_AUTH_SECRET` | **Obligatoria en producción.** Si se cambia, se cierran todas las sesiones. |
| `FRONTEND_URL` | No se define en producción: como Express sirve el frontend, se usa `BETTER_AUTH_URL`. |
| `TRUST_PROXY` | Déjala sin definir si Node recibe las peticiones directamente. Usa `1` solo si hay un proxy delante (ver [HTTPS](#https-opcional)). |

Si el servidor no arranca porque falta alguna variable obligatoria, lo indica en el log: `Falta la variable de entorno ...`.

### Paso 5: Compilar el frontend

```bash
cd /srv/prototipo/frontend
npm ci                        # instala las dependencias exactas del package-lock.json
npm run build                 # genera frontend/dist/
```

### Paso 6: Compilar el backend y migrar la base de datos

```bash
cd /srv/prototipo/backend
npm ci
npm run build                 # genera el cliente de Prisma y compila TypeScript en dist/
npm run prisma:deploy         # aplica las migraciones pendientes
```

> No uses `npm ci --omit=dev`: `prisma` y `typescript` son dependencias de desarrollo y se necesitan para compilar.

### Paso 7: Probar el arranque

```bash
cd /srv/prototipo/backend
NODE_ENV=production npm start
```

Debes ver:

```
✔ Conectado a la base de datos
✔ Roles creados: coordinador_practica, profesor_practica, jefatura_carrera
✔ Servidor escuchando en http://localhost:3000
✔ Sirviendo el frontend desde /srv/prototipo/frontend/dist
```

Si en vez de la última línea aparece `⚠ No se encontró el build del frontend`, revisa el paso 5. Detén el servidor con `Ctrl+C`.

### Paso 8: Dejar la aplicación en ejecución con PM2

`backend/ecosystem.config.cjs` ya define cómo ejecutarla (`dist/server.js` con `NODE_ENV=production`).

```bash
cd /srv/prototipo/backend
pm2 start ecosystem.config.cjs

pm2 status                                  # debe mostrar "prototipo" en estado online
curl http://localhost:3000/api/health       # {"status":"ok"}

# Arrancar automáticamente al reiniciar el servidor
pm2 save
pm2 startup                                 # ejecuta el comando que imprime
```

### Paso 9: Abrir el puerto

```bash
sudo ufw allow OpenSSH
sudo ufw allow 3000/tcp
sudo ufw enable
```

### Paso 10: Verificar

1. Abre `http://IP_DEL_SERVIDOR:3000`: debe redirigir a `/login`.
2. Entra a **Crea una**, registra un usuario y elige un rol: debe llevarte al dashboard.
3. Recarga la página en `/dashboard`: debe mantener la sesión.
4. Cierra sesión e inicia sesión de nuevo.

---

## Actualizar una versión desplegada

```bash
cd /srv/prototipo
git pull

cd frontend
npm ci
npm run build

cd ../backend
npm ci
npm run build
npm run prisma:deploy         # aplica las migraciones nuevas, si las hay
pm2 restart prototipo
```

Hay que reiniciar con PM2 incluso si solo cambió el frontend: Express comprueba si existe `frontend/dist` al arrancar.

---

## HTTPS (opcional)

Node sirve la aplicación por HTTP. Para usar un dominio con HTTPS hace falta algo delante que gestione el certificado, por ejemplo:

- **Un hosting que ya lo incluya** (Render, Railway, Fly.io y similares).
- **Un proxy en el servidor**, como Caddy, que obtiene y renueva el certificado automáticamente.

En los dos casos:

1. Cambia `BETTER_AUTH_URL` a la URL con `https://` (por ejemplo `https://prototipo.midominio.cl`).
2. Agrega `TRUST_PROXY=1` al `.env`, para que el backend obtenga la IP real de los usuarios a través del proxy.
3. Ejecuta `pm2 restart prototipo`.
4. Cierra el puerto 3000 al exterior (`sudo ufw delete allow 3000/tcp`), para que solo el proxy acceda a Node.

---

## Comandos útiles

| Comando | Qué hace |
|---|---|
| `pm2 logs prototipo` | ver los logs en vivo |
| `pm2 restart prototipo` | reiniciar la aplicación |
| `npx prisma migrate status` (en `backend/`) | ver si hay migraciones pendientes |
| `npm run prisma:studio` (en `backend/`) | explorar la base de datos en el navegador |

## Solución de problemas

| Síntoma | Causa probable |
|---|---|
| El login responde *Invalid origin* | `BETTER_AUTH_URL` no coincide con la URL del navegador (revisa protocolo, IP o dominio y puerto). Corrige el `.env` y ejecuta `pm2 restart prototipo`. |
| `Falta la variable de entorno ...` en los logs | Falta `BETTER_AUTH_URL` o `BETTER_AUTH_SECRET` en el `.env`. |
| *No se pudo iniciar el servidor* | `DATABASE_URL` incorrecta o PostgreSQL detenido (`sudo systemctl status postgresql`). |
| `/login` responde `{"message":"No existe la ruta GET /login"}` | No existe `frontend/dist`: ejecuta el paso 5 y luego `pm2 restart prototipo`. |
| `npm ci` avisa de *install-scripts* y luego falla Prisma | npm bloqueó el script de instalación de Prisma. Ejecuta `npm install-scripts approve @prisma/engines` y vuelve a ejecutar `npm ci`. |
