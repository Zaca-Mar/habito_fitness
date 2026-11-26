# Habito Fitness · Gestión de gimnasio (v2)

Alumnos, cuotas, caja (ingresos/egresos por medio de pago) y reportes mensuales.

## Stack
- **backend/**: NestJS 10 + TypeORM + MySQL. JWT (15 min) + refresh token rotativo en cookie `httpOnly`, bcrypt, helmet, rate limit en login, validación global.
- **frontend/**: React 18 + Vite + TypeScript. Sin librería de rutas: la navegación se resuelve con estado.

## Puesta en marcha (Yarn)
```
# 1) Base de datos: crear una BASE NUEVA y vacía en MySQL (TypeORM crea las tablas solo)
CREATE DATABASE habito_fitness_v2 CHARACTER SET utf8mb4;

# 2) Terminal 1 · API  → http://localhost:4000
cd backend
yarn install
copy .env.example .env        # (Linux/Mac: cp)  y completar DB_USER, DB_PASSWORD, JWT_SECRET
yarn crear-admin "Tu Nombre" tu@email.com "ClaveLarga123"
yarn start:dev

# 3) Terminal 2 · Web  → http://localhost:5173
cd frontend
yarn install
yarn dev
```
Datos de prueba (opcional): ejecutar `backend/seed-alumnos.sql` en Workbench (ajustar el `USE`).
Luego, desde **Ajustes**, definir el monto de la cuota y crear a los profes.

## Estructura del backend
Cada módulo separa **entity, dto, service y controller**: el controller solo recibe y delega, el service tiene la lógica.
```
backend/src/
├── main.ts · app.module.ts
├── config/          # conexión a la base
├── common/          # enums, BaseEntidad (borrado lógico), guards globales, decoradores, utilidades
├── auth/            # login, refresh, logout, refresh_tokens
├── usuarios/        # admin y profes
├── alumnos/         # entity · dto · service · controller
├── cuotas/          # genera, cobra (transacción), anula, elimina
├── movimientos/     # caja: ingresos/egresos y saldo
├── reportes/        # resumen mensual (solo admin)
├── configuracion/   # monto fijo de la cuota
├── auditoria/       # quién hizo qué (global)
└── database/        # crear-admin
```
Dependencias entre módulos (sin ciclos): `cuotas → movimientos, configuracion`. `auditoria` es global.

## Estructura del frontend
```
frontend/src/
├── api.ts · auth.tsx · hooks.ts · tipos.ts · formato.ts · estilos.css · App.tsx
├── componentes/     # Modal, Avisos (toasts), ui (Dato, Insignia, Encabezado…)
└── paginas/         # Login, Shell (marco), alumnos/, cuotas/, caja/, reportes/, admin/
```

## Permisos
| | Profe | Admin |
|---|---|---|
| Alumnos, cuotas, caja (crear, editar, eliminar) | ✔ | ✔ |
| Reportes, monto de cuota, usuarios | ✘ | ✔ |

Todo lo que se elimina es **borrado lógico** (`eliminadoEn`) y cada acción queda en la tabla `auditoria`.

## Producción
`cd frontend && yarn build`, luego `cd backend && yarn build && NODE_ENV=production yarn start`: el backend sirve el frontend compilado.
Usar HTTPS, `DB_SYNC=false` y migraciones de TypeORM.
