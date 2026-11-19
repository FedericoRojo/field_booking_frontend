# Field Booking — Aplicación Web

Plataforma multi-tenant de reservas para complejos deportivos (fútbol 5, pádel, etc.). Los jugadores reservan un turno y pagan una seña online. El dueño del complejo maneja el negocio desde un panel de administración.

Este repositorio es la **aplicación web en React**. La API REST está en [field_booking_backend](https://github.com/FedericoRojo/field_booking_backend).

> **Estado:** MVP en producción, en etapa de ajustes antes de sumar al primer cliente pago.

## Demo

**Flujo del jugador:** elegir un turno, pagar la seña con MercadoPago y quedar con la reserva confirmada

https://github.com/user-attachments/assets/40533a6c-3d42-4a42-a39c-72d62f3a1c67

**Flujo del admin:** el dueño del complejo maneja el negocio desde el panel

https://github.com/user-attachments/assets/5f273892-9983-489c-ae77-2ce9dddcb8a0

---

## Funcionalidades

### Jugadores
- **Reserva paso a paso**: elegir fecha, duración y un turno libre, revisar el detalle del precio (con descuentos automáticos) y pagar
- **Seña online con MercadoPago**, con páginas de retorno para pago aprobado, pendiente y rechazado, y la opción de "reintentar pago" para pagos sin terminar
- **Panel "Mis reservas"** con filtros por estado, paginación y cancelación, según las reglas del complejo
- Registro e inicio de sesión con email y contraseña o con **Google**, y recuperación de contraseña

### Panel de administración
- **Grilla diaria de horarios** de todas las canchas, con el estado de cada reserva por color y un modal con el detalle de cada turno
- **Reservas manuales y fijas** para clientes que llaman o escriben en vez de usar la app
- **Gestión de recursos**: tipos de cancha, canchas, precios por duración
- **Editor de disponibilidad**, incluida la carga masiva de horarios de apertura para varios días
- **Reglas de descuento** por día de la semana y franja horaria
- **Configuración de pagos**: conectar la cuenta de MercadoPago del complejo con un clic (OAuth)
- **Configuración del negocio**: % de seña, anticipación para reservar, plazo de cancelación
- **Panel de métricas**: reservas e ingresos

---

## Aspectos técnicos destacados

- **Un solo build para todos los clientes (white-label).** Al arrancar, la app lee el nombre, el logo y las reglas de negocio del complejo desde un endpoint público. El backend resuelve de qué complejo se trata según el dominio, así cada cliente tiene su sitio con su marca y en su propio dominio, desde un único deploy en Vercel.
- **Grilla de turnos calculada en el cliente, validada en el servidor.** El hook `useBookingEngine` toma los horarios de apertura, las reservas existentes, la anticipación mínima y máxima y la zona horaria del complejo, arma la grilla de turnos reservables y aplica las reglas de precio. La API solo entrega los datos sin procesar (horarios de apertura, intervalos ya reservados y reglas de precio), y el usuario ve el precio final de cada turno antes de confirmar. El cálculo es solo para la experiencia de uso: al reservar, el frontend manda únicamente la cancha y el horario, y el backend vuelve a validar todo (disponibilidad, superposición con otras reservas, anticipación y duración) y recalcula el precio por su cuenta.
- **Autenticación por cookie, sin tokens en JavaScript.** La sesión sale de una cookie httpOnly que valida el backend (`/auth/me`). El frontend nunca guarda ni maneja un JWT.
- **Estructura clara.** Las páginas están divididas en componentes, hooks y utils por funcionalidad. El acceso a la API pasa por un servicio tipado por entidad. Lo global (tenant, autenticación, notificaciones, diálogos de confirmación) vive en providers de React Context.
- **Lógica testeada.** Vitest y Testing Library cubren el motor de reservas: generación de turnos, resta de los intervalos ya reservados y filtro por anticipación.

---

## Stack

| | |
|---|---|
| Framework | React 19, TypeScript, Vite |
| Estilos | TailwindCSS 4, lucide-react (íconos) |
| Ruteo | React Router 7 |
| Fechas | date-fns |
| Autenticación | Sesiones con cookie httpOnly, login con Google (el OAuth lo maneja el backend) |
| Tests | Vitest, Testing Library, jsdom |
| Deploy | Vercel |

---

## Correrlo en local

**Requisitos:** Node.js 20+ y el [backend](https://github.com/FedericoRojo/field_booking_backend) corriendo.

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3001

npm run dev   # http://localhost:3000
npm test      # tests unitarios
npm run lint  # chequeo de tipos
```

---

## Autor

**Federico Rojo**. Diseñé y desarrollé este proyecto de punta a punta: producto, modelo de datos, backend, frontend y deploy.
