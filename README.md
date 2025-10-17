# CRM Pro - Sistema de Gestión de Clientes

Sistema CRM completo y profesional desarrollado con Next.js, Node.js, Express y PostgreSQL.

## 🚀 Características

- **Dashboard interactivo** con estadísticas en tiempo real
- **Gestión de clientes** con búsqueda avanzada
- **Módulo de ventas** con seguimiento de oportunidades
- **Sistema de tareas** con asignación y recordatorios
- **Autenticación JWT** con roles (admin, vendedor, soporte)
- **Diseño responsive** con modo oscuro
- **Dockerizado** para fácil despliegue

## 📋 Requisitos Previos

- Node.js 20+
- Docker y Docker Compose
- PostgreSQL 16+ (si no usas Docker)

## 🛠️ Instalación

### Opción 1: Con Docker (Recomendado)

1. Clona el repositorio:
```bash
git clone <repository-url>
cd crm-pro
```

2. Inicia los contenedores:
```bash
docker-compose up -d
```

3. Accede a la aplicación:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000

### Opción 2: Instalación Manual

1. Instala las dependencias del frontend:
```bash
npm install
```

2. Instala las dependencias del backend:
```bash
cd backend
npm install
```

3. Configura las variables de entorno:
```bash
# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:4000

# Backend (.env)
DATABASE_URL=postgresql://crm_user:crm_password@localhost:5432/crm_database
JWT_SECRET=your-super-secret-jwt-key
PORT=4000
```

4. Ejecuta las migraciones de la base de datos:
```bash
cd backend
npm run migrate
npm run seed
```

5. Inicia el servidor de desarrollo:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
```

## 📦 Estructura del Proyecto

```
crm-pro/
├── app/                    # Páginas de Next.js
│   ├── dashboard/         # Dashboard principal
│   ├── clientes/          # Gestión de clientes
│   ├── ventas/            # Gestión de ventas
│   ├── tareas/            # Gestión de tareas
│   └── login/             # Autenticación
├── components/            # Componentes React
│   ├── layout/           # Layout y navegación
│   ├── dashboard/        # Componentes del dashboard
│   ├── clients/          # Componentes de clientes
│   ├── sales/            # Componentes de ventas
│   └── tasks/            # Componentes de tareas
├── backend/              # API Backend
│   ├── src/
│   │   ├── models/      # Modelos Sequelize
│   │   ├── routes/      # Rutas Express
│   │   ├── controllers/ # Controladores
│   │   └── middleware/  # Middleware (auth, etc.)
│   └── config/          # Configuración
└── docker-compose.yml   # Configuración Docker
```

## 🔐 Usuarios de Prueba

Después de ejecutar los seeds, puedes usar estos usuarios:

- **Admin**: admin@crm.com / admin123
- **Vendedor**: vendedor@crm.com / vendedor123
- **Soporte**: soporte@crm.com / soporte123

## 🎨 Tecnologías

- **Frontend**: Next.js 15, React 19, Tailwind CSS, Recharts
- **Backend**: Node.js, Express.js, Sequelize ORM
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT (JSON Web Tokens)
- **Despliegue**: Docker, Docker Compose

## 📝 Próximos Pasos

El backend con Express y Sequelize se desarrollará en las siguientes tareas del proyecto.

## 📄 Licencia

MIT
```
