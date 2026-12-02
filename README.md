# Sartorial Prestige — Frontend SPA

### Interfaz Web de Administración, Punto de Venta (POS), Catálogo E-commerce de Alta Confección y Asesor de Estilo con IA

[![Vue](https://img.shields.io/badge/Vue.js-v3.5-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-v5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-v6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Pinia](https://img.shields.io/badge/Pinia-State-FFD859?style=for-the-badge&logo=vuedotjs&logoColor=black)](https://pinia.vuejs.org/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-v5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-v4.4-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)

---

Aplicación cliente **Single Page Application (SPA)** de **Sartorial Prestige**, construida con **Vue 3 (Composition API)**, **TypeScript**, **Pinia**, **Vue Router 4** y **Bootstrap 5** bajo la identidad visual **Obsidian & Gold** para la gestión integral de una boutique de ropa formal y semiformal.

> **Repositorio Backend complementario:** [backend_sis257_sartorial](https://github.com/ArielCusipumaOrtega/backend_sis257_sartorial)
>
> **Despliegue en Producción (Render):**
> - **Aplicación Web (Frontend)**: [https://frontend-sis257-sartorial.onrender.com](https://frontend-sis257-sartorial.onrender.com)
> - **API REST (Backend)**: [https://backend-sis257-sartorial.onrender.com/api/v1](https://backend-sis257-sartorial.onrender.com/api/v1)
> - **Documentación Swagger**: [https://backend-sis257-sartorial.onrender.com/api/docs](https://backend-sis257-sartorial.onrender.com/api/docs)
>
> *(Nota: en el plan gratuito de Render el servidor backend entra en reposo tras 15 min de inactividad; la primera carga puede tardar ~30–50 s en despertar).*

---

## Tabla de Contenidos

- [Características Principales](#características-principales)
- [Experiencia por Rol](#experiencia-por-rol)
- [Componentes y Módulos Clave](#componentes-y-módulos-clave)
- [Rutas de la Aplicación](#rutas-de-la-aplicación)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Instalación y Configuración](#instalación-y-configuración)
- [Ejecución con Docker](#ejecución-con-docker)
- [Credenciales de Prueba](#credenciales-de-prueba)
- [Información Académica](#información-académica)

---

## Características Principales

1. **Catálogo E-commerce de Alta Sastrería**:
   - Navegación paginada de **8 prendas por página**, filtros reactivos por categoría, marca y búsqueda de texto, además de ordenamiento por precio.
   - Ficha técnica de confección (paño, corte, talla, color, marca y promociones activas) con offcanvas de bolsa de compras persistente en `localStorage` (`stores/cart.ts`).
   - Checkout guiado con selección de **Retiro en Boutique** o **Envío a Domicilio con Portatrajes** y múltiples medios de pago.
2. **Terminal de Punto de Venta (POS) con Escáner Óptico**:
   - Búsqueda rápida por SKU o nombre y lectura en vivo de códigos de barras (EAN-13, CODE-128) y códigos QR desde cámara web o móvil mediante `html5-qrcode`.
   - Cálculo instantáneo de descuentos, subtotales, cambio en efectivo y barra de cobro adaptada para dispositivos móviles.
   - Descarga directa de tickets térmicos de 80mm y facturas A4 en PDF generados por el backend.
3. **Asesor de Estilo Virtual con Inteligencia Artificial**:
   - Modal conversacional de alta costura ([AsesorEstiloModal.vue](src/components/common/AsesorEstiloModal.vue)) accesible desde el catálogo online y el mostrador POS.
   - Presenta recomendaciones personalizadas según ocasión, código de etiqueta y medidas anatómicas del cliente, con opción de añadir prendas individuales o el look completo en un clic.
4. **Dashboards Ejecutivos y Analítica Comercial**:
   - Gráficos interactivos con **Chart.js** de ingresos mensuales por gestión y distribución del catálogo en [AdminDashboardView.vue](src/views/AdminDashboardView.vue) y [ReportesView.vue](src/views/ReportesView.vue).
   - Exportación de reportes administrativos en formato Excel (`.xlsx`).
5. **Seguridad y Navegación Protegida por Roles**:
   - Guards de navegación en [router/index.ts](src/router/index.ts) que previenen el acceso cruzado entre `ADMIN`, `VENDEDOR` y `CLIENTE`.
   - Interceptores de **Axios** ([plugins/axios.ts](src/plugins/axios.ts)) con inyección automática de `Bearer JWT` y gestión centralizada de expiración de sesión.
6. **Diseño Responsivo y Componentes Reutilizables**:
   - Layouts diferenciados con sidebar retráctil y backdrop móvil ([AdminLayout.vue](src/components/AdminLayout.vue), [VendedorLayout.vue](src/components/VendedorLayout.vue), [useSidebar.ts](src/composables/useSidebar.ts)).
   - Biblioteca interna de componentes (`DataTable`, `PriceTag`, `StatusBadge`, `AsesorEstiloModal`) y soporte de visualización/restauración de registros eliminados (*Soft Delete*).

---

## Experiencia por Rol

### Administrador (`ADMIN`)
- Dashboard ejecutivo con KPIs en tiempo real y alertas de stock bajo.
- Gestión CRUD completa de Prendas (con carga directa de fotos), Categorías, Marcas, Proveedores, Promociones, Outfits/Combos, Usuarios y Roles.
- Registro de compras a proveedores, historial de ventas, supervisión de cajas, pagos, deliveries, reportes gráficos/Excel y bitácora de auditoría.

### Asesor de Estilo / Vendedor (`VENDEDOR`)
- Panel operativo con acceso rápido al terminal POS, escáner QR/barras y Asesor de Estilo IA en mostrador.
- Apertura, seguimiento y arqueo/cierre de caja por turno.
- Registro ágil de clientes y fichas de medidas antropométricas, además del seguimiento de despachos a domicilio.

### Cliente Exclusivo (`CLIENTE`)
- Exploración del catálogo online con paginación y filtros avanzados.
- Consulta al Asesor de Estilo Virtual, gestión de carrito en offcanvas y confirmación de pedidos online.

---

## Componentes y Módulos Clave

| Archivo | Descripción |
|:---|:---|
| `src/components/common/DataTable.vue` | Tabla reutilizable con búsqueda con debounce, paginación server-side y filtro de eliminados |
| `src/components/common/PriceTag.vue` | Formateador de moneda en bolivianos (`Bs.`) con modo horizontal y apilado en 3 filas |
| `src/components/common/StatusBadge.vue` | Insignias unificadas para estados de ventas, caja, delivery y registros activos/inactivos |
| `src/components/common/AsesorEstiloModal.vue` | Interfaz modal para consultas al Asesor de Estilo IA y agregado al carrito/POS |
| `src/components/CreateComboModal.vue` | Creador interactivo de outfits y combos combinando múltiples prendas del inventario |
| `src/stores/auth.ts` | Estado global de autenticación, perfil de usuario y rol activo |
| `src/stores/cart.ts` | Carrito de compras global persistente con contador reactivo y control de offcanvas |

---

## Rutas de la Aplicación

- **Públicas**: `/` (Catálogo E-commerce), `/login`, `/register`
- **Panel Administrador (`/admin/*`)**: `dashboard`, `usuarios`, `roles`, `categorias`, `marcas`, `proveedores`, `clientes`, `productos`, `combos`, `compras`, `compras/nueva`, `ventas`, `ventas/nueva`, `caja`, `delivery`, `promociones`, `pagos`, `reportes`, `auditoria`, `configuracion`, `perfil`
- **Panel Vendedor (`/vendedor/*`)**: `dashboard`, `ventas/nueva`, `ventas`, `clientes`, `productos`, `caja`, `delivery`, `perfil`

---

## Estructura del Proyecto

```text
frontend_sis257_sartorial/
├── src/
│   ├── assets/
│   │   └── styles.css              # Identidad visual Obsidian & Gold sobre Bootstrap 5
│   ├── components/
│   │   ├── common/                 # AsesorEstiloModal, DataTable, PriceTag, StatusBadge
│   │   ├── AdminLayout.vue         # Layout principal del panel administrativo
│   │   ├── VendedorLayout.vue      # Layout del asesor comercial / POS
│   │   └── CreateComboModal.vue    # Modal para armar outfits y combos
│   ├── composables/
│   │   └── useSidebar.ts           # Estado responsivo de navegación lateral
│   ├── helpers/
│   │   └── index.ts                # Utilidades de formato Bs., fechas y JWT
│   ├── plugins/
│   │   └── axios.ts                # Cliente HTTP con interceptores JWT
│   ├── router/
│   │   └── index.ts                # Vue Router 4 con guards por rol
│   ├── stores/
│   │   ├── auth.ts                 # Pinia store de autenticación
│   │   └── cart.ts                 # Pinia store del carrito persistente
│   ├── views/                      # 25 vistas SPA (Catálogo, POS, CRUDs, Reportes, Auditoría)
│   ├── App.vue                     # Componente raíz
│   └── main.ts                     # Inicialización Vue 3, Pinia, Router y Bootstrap
├── .env.sample                     # Plantilla de configuración del endpoint API
├── Dockerfile                      # Imagen Docker para ejecución en contenedor
├── index.html                      # Punto de entrada HTML
├── package.json                    # Dependencias y scripts Vite
├── tsconfig.json                   # Configuración TypeScript
└── vite.config.ts                  # Configuración del bundler Vite
```

---

## Instalación y Configuración

### Requisitos Previos

- **Node.js** `>= 18`
- **npm** `>= 9`
- **Backend API** de Sartorial Prestige en ejecución (`http://127.0.0.1:3000/api/v1`)

### 1. Clonar el repositorio e instalar dependencias

```bash
git clone https://github.com/ArielCusipumaOrtega/frontend_sis257_sartorial.git
cd frontend_sis257_sartorial
npm install
```

### 2. Configurar variables de entorno

Copie `.env.sample` a `.env` y ajuste la URL base de la API si corresponde:

```env
VITE_BASE_URL_ENDPOINT=http://127.0.0.1:3000/api/v1/
```

### 3. Ejecutar en desarrollo o compilar para producción

```bash
# Servidor de desarrollo (http://localhost:5173)
npm run dev

# Compilar bundle de producción
npm run build

# Previsualizar compilación de producción
npm run preview
```

---

## Ejecución con Docker

```bash
docker build -t sartorial-frontend .
docker run -p 5173:5173 --env-file .env sartorial-frontend
```

---

## Credenciales de Prueba

La vista `/login` incluye botones de acceso rápido con los usuarios creados por el seeder del backend:

| Perfil | Nombre | Usuario | Contraseña | Ruta Inicial |
|:---|:---|:---|:---|:---|
| **Administrador** | Ariel Cusipuma Ortega | `admin` | `admin123` | `/admin/dashboard` |
| **Asesor POS / Vendedor** | Mauricio Castillo | `vendedor1` | `vend123` | `/vendedor/dashboard` |
| **Cliente Exclusivo** | Carlos Roca | `cliente1` | `client123` | `/` |

---

## Información Académica

- **Asignatura**: SIS257 — Desarrollo de Aplicaciones Internet II
- **Estudiante**: Ariel Cusipuma Ortega
- **Docente**: Ing. Esnor Noel Enrique Vaca Moreno
- **Universidad**: Universidad Mayor, Real y Pontificia de San Francisco Xavier de Chuquisaca
- **Proyecto**: Sartorial Prestige — Frontend SPA
