# Booking Platform REST API (NestJS)

Welcome to the **Booking Platform REST API** codebase, built as a technical assessment for the **Software Engineer Intern (NestJS)** position at **EN2H**.

This project provides a clean, modular REST API for managing service catalogs and customer bookings. It is designed using industry-standard NestJS architectural practices, TypeORM, and secure JWT-based authentication.

---

## 🚀 Project Overview

The Booking Platform consists of:
1. **User Authentication Module**: Registration, login, access and refresh token rotation, password hashing with bcrypt, and route guards.
2. **Service Management**: Fully featured CRUD operations for managing booking categories, protected so that only authenticated users can write or modify services.
3. **Booking Management**: Customers can schedule bookings for services without authentication. The system handles duplicate bookings protection, prevents bookings in the past, validates status transitions (e.g., cancelled bookings cannot be completed), and supports status filtering, customer searching, and page-based pagination.
4. **API Documentation**: Interactive Swagger endpoints for simple API testing out-of-the-box.
5. **Database Flexibility**: Support for both **SQLite** (default for effortless local running) and **PostgreSQL** (preferred for production) using configuration settings.

---

## 🛠️ Installation Steps

Follow these steps to run the project locally on your machine.

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **Docker & Docker Compose** (Optional, only required if running PostgreSQL database)

### Setup Instructions

1. **Clone the Repository** (or navigate to the workspace folder):
   ```bash
   cd EN2H
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy the example environment configuration to create a `.env` file:
   ```bash
   cp .env.example .env
   ```
   *Note: For Windows PowerShell, use:*
   ```powershell
   Copy-Item .env.example .env
   ```

---

## ⚙️ Environment Variables

The `.env` file contains configuration defaults. Below is a breakdown of the key variables:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | The port the application server runs on | `3000` |
| `NODE_ENV` | Environment stage (`development` / `production`) | `development` |
| `DB_TYPE` | Active database engine (`sqlite` / `postgres`) | `sqlite` |
| `DB_DATABASE` | SQLite database file name (if `sqlite`) | `database.sqlite` |
| `DB_HOST` | PostgreSQL Host address (if `postgres`) | `localhost` |
| `DB_PORT` | PostgreSQL database port (if `postgres`) | `5432` |
| `DB_USERNAME` | PostgreSQL database user | `postgres` |
| `DB_PASSWORD` | PostgreSQL database password | `postgres` |
| `DB_SSL` | Enable SSL for production database connection | `false` |
| `JWT_ACCESS_SECRET` | Secret key used to sign JWT Access tokens | *A secure random string* |
| `JWT_ACCESS_EXPIRATION` | Validity duration of access tokens | `15m` |
| `JWT_REFRESH_SECRET` | Secret key used to sign JWT Refresh tokens | *A secure random string* |
| `JWT_REFRESH_EXPIRATION` | Validity duration of refresh tokens | `7d` |

---

## 🗄️ Database Setup

The project supports both PostgreSQL and SQLite.

### Option A: SQLite (Default & Recommended for Easy Review)
By default, the `.env` is configured to use `DB_TYPE=sqlite`. This requires no separate database server. TypeORM will write to a local file named `database.sqlite` in the project root.

### Option B: PostgreSQL (Preferred / Docker Setup)
1. In your `.env` file, change:
   ```env
   DB_TYPE=postgres
   ```
2. Start the database container:
   ```bash
   docker compose up -d
   ```
   This spins up a containerized PostgreSQL instance matching the connection settings inside `.env`.

---

## 🔄 Running Migrations

Database tables are managed using TypeORM migrations. 

- **Run pending migrations** (Sets up initial schema tables):
  ```bash
  npm run migration:run
  ```
- **Revert the last migration**:
  ```bash
  npm run migration:revert
  ```
- **Generate a new migration** (If you modify any database entities):
  ```bash
  npm run migration:generate -- src/database/migrations/YourMigrationName
  ```

---

## 🏃 Running the Application

- **Development Mode** (With watch mode and live reload):
  ```bash
  npm run start:dev
  ```
- **Production Build**:
  ```bash
  npm run build
  npm run start:prod
  ```
- **Run Unit Tests**:
  ```bash
  npm run test
  ```

---

## 📖 API Documentation

Once the application is running, the interactive Swagger UI is available at:
👉 **[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

You can use the Swagger UI to test all endpoints. For secured routes (such as creating services or updating bookings), perform these steps:
1. Register a new user at `POST /api/auth/register`.
2. Login at `POST /api/auth/login` to obtain the `accessToken`.
3. Click the **Authorize** button at the top right of the Swagger UI.
4. Enter your token in the format: `Bearer YOUR_ACCESS_TOKEN`.
5. Execute protected routes.

---

## 📝 Assumptions Made

1. **Unauthenticated Bookings**: As stated in the requirements ("Customers can create bookings without authentication"), `POST /api/bookings` is fully public. However, searching, filtering, and updating bookings are protected by administrative guards (`JwtAuthGuard`) to protect customer privacy and manage service capacity.
2. **Double Booking Slot Definition**: Two bookings are considered duplicates if they target the same `serviceId`, `bookingDate` (YYYY-MM-DD), and `bookingTime` (HH:MM). Cancelled bookings are excluded from this double-booking check so slots can be re-booked.
3. **Roles and Permissions**: Any authenticated user can manage services and bookings (simplified admin user model). In a larger scale application, we would expand the User schema with roles (e.g. `'admin'`, `'customer'`, `'staff'`).

---

## 🚀 Future Improvements

1. **Email / SMS Notifications**: Integrate SendGrid or Twilio to send automatic confirmation emails/SMS to customers once booking is `CONFIRMED` or `CANCELLED`.
2. **Service Capacity/Staff Assignment**: Expand the schema to include `Staff` entities so that bookings are assigned to specific team members, ensuring that duplicate bookings check is performed per staff member instead of per service.
3. **Interactive Slot Finder**: Add an endpoint that returns all open/available slots for a given service on a specific date, making it easy for frontend calendar components to display open times.
