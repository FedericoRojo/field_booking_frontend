# Field Booking — Web App

A multi-tenant booking platform for sports complexes (5-a-side football, padel, etc.). Players book a time slot and pay a deposit online. The complex owner runs the business from an admin panel.

This repository is the **React web app**. The REST API lives in [field_booking_backend](https://github.com/FedericoRojo/field_booking_backend).

> **Status:** MVP in production, being refined before onboarding the first paying client.

## Demo

**Player flow:** pick a slot, pay the deposit through MercadoPago, and get the booking confirmed

https://github.com/user-attachments/assets/40533a6c-3d42-4a42-a39c-72d62f3a1c67

**Admin flow:** the complex owner runs the business from the panel

https://github.com/user-attachments/assets/5f273892-9983-489c-ae77-2ce9dddcb8a0

---

## Features

### Player side
- **Step-by-step booking flow**: pick a date, a duration and a free slot, review the price breakdown (with automatic discounts), then pay
- **Online deposit through MercadoPago**, with dedicated success, pending and failure return pages, plus a "retry payment" option for unfinished payments
- **"My bookings" dashboard** with status filters, pagination and cancellation, following the complex's rules
- Sign up and log in with email/password or **Google**, plus password recovery

### Admin panel
- **Daily schedule grid** across all fields, with color-coded booking status and a detail modal for each slot
- **Manual and recurring bookings** for customers who call or text instead of using the app
- **Resource management**: field types, fields, prices per duration
- **Availability editor**, including bulk creation of opening hours across several days
- **Discount rules** by day of the week and time range
- **Payment settings**: connect the complex's own MercadoPago account with one click (OAuth)
- **Business settings**: deposit %, booking lead time, cancellation window
- **Metrics dashboard**: bookings and revenue

---

## Technical highlights

- **One build serves every client (white-label).** The app reads the complex's name, logo and business rules from a public endpoint at startup. The backend resolves which complex it is from the domain, so each client gets a branded site on their own domain from a single Vercel deployment.
- **Slot calculation on the client.** The `useBookingEngine` hook turns opening hours, existing bookings, minimum and maximum lead time and the complex's timezone into a grid of bookable slots, then applies pricing rules to show the final price before the user commits.
- **Cookie-based auth with no tokens in JavaScript.** Session state comes from an httpOnly cookie that the backend validates (`/auth/me`). The frontend never stores or handles a JWT.
- **Clear structure.** Pages are split into per-feature components, hooks and utils. API access goes through one typed service per entity. Global concerns (tenant, auth, notifications, confirm dialogs) live in React Context providers.
- **Tested logic.** Vitest and Testing Library cover the booking engine: slot generation, subtracting booked intervals and lead-time filtering.

---

## Tech stack

| | |
|---|---|
| Framework | React 19, TypeScript, Vite |
| Styling | TailwindCSS 4, lucide-react (icons) |
| Routing | React Router 7 |
| Dates | date-fns |
| Auth | httpOnly cookie sessions, Google sign-in (OAuth handled by the backend) |
| Testing | Vitest, Testing Library, jsdom |
| Deployment | Vercel |

---

## Running locally

**Requirements:** Node.js 20+ and the [backend](https://github.com/FedericoRojo/field_booking_backend) running.

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:3001

npm run dev   # http://localhost:3000
npm test      # unit tests
npm run lint  # type check
```

---

## Author

**Federico Rojo**. I designed and built this project end to end: product, data model, backend, frontend and deployment.
