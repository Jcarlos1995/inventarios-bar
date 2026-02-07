# Sistema de Inventarios para Bar

Sistema de gestión de inventarios y ventas para bares, con manejo de usuarios jerárquico.

## Stack tecnológico

- **Frontend:** React + Vite + Tailwind CSS + React Query + Zustand
- **Backend:** Node.js + Express + Prisma
- **Base de datos:** PostgreSQL

## Estructura del proyecto

```
├── backend/          # API REST
│   ├── prisma/       # Schema y migraciones
│   └── src/
│       ├── controllers/
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       ├── config/
│       └── utils/
│
└── frontend/         # SPA React
    └── src/
        ├── components/
        ├── pages/
        ├── layouts/
        ├── services/
        ├── store/
        └── hooks/
```

## Módulos

| Módulo | Descripción |
|--------|-------------|
| **Auth** | Login con JWT |
| **Usuarios** | CRUD solo para Administrador (crea usuarios con roles) |
| **Productos** | Bebidas, categorías, precios, código de barras |
| **Inventario** | Stock, movimientos, alertas |
| **Proveedores** | Gestión de proveedores |
| **Ventas** | Registro con escáner de barras e impresión de recibo |
| **Reportes** | Dashboard, ventas, consumo |

## Jerarquía de roles y permisos

| Rol | Acceso |
|-----|--------|
| **Administrador** | Solo registro y gestión de usuarios |
| **Gerente** | Productos, inventario, proveedores, reportes |
| **Almacenero** | Solo inventario |
| **Ventas** | Solo ventas de productos |

## Instalación

### Requisitos

- Node.js 18+
- PostgreSQL 14+
- npm o pnpm

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tu DATABASE_URL y JWT_SECRET
npx prisma generate
npx prisma migrate dev
npx prisma db seed   # Crea usuario admin: admin@bar.com / admin123
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Desarrollo

- Backend: http://localhost:4000
- Frontend: http://localhost:5173 (proxy a /api → backend)

## Variables de entorno

Ver `.env.example` en la raíz del proyecto.
