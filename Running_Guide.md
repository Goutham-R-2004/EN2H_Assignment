# Booking Platform API - Running Guide

This guide describes how to install, configure, test, and run the **Booking Platform REST API** application locally.

---

## 1. Prerequisites

Ensure you have the following software installed on your machine:
*   **Node.js**: Version 18.0.0 or higher
*   **npm**: Version 9.0.0 or higher
*   **Docker & Docker Compose**: (Optional, only required if you choose to run PostgreSQL)

---

## 2. Quick Setup (SQLite - Out-of-the-Box)

The application is configured to run on **SQLite** by default. This does not require setting up database engines locally, making evaluation quick and easy.

1.  **Clone / Copy the project** and open your terminal in the root directory.
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Set up environment configuration**:
    Duplicate the `.env.example` file to create your `.env` configuration:
    *   **Mac / Linux**:
        ```bash
        cp .env.example .env
        ```
    *   **Windows PowerShell**:
        ```powershell
        Copy-Item .env.example .env
        ```
4.  **Run migrations** (Builds the database tables inside `database.sqlite`):
    ```bash
    npm run migration:run
    ```
5.  **Start the server in Development Mode**:
    ```bash
    npm run start:dev
    ```
    *The application will boot, and you should see the confirmation logs: Server running at `http://localhost:3000/api`.*

---

## 3. Alternative Database Setup (PostgreSQL)

If you prefer to run the application using **PostgreSQL** (the preferred database engine):

1.  In your `.env` file, change the database type:
    ```env
    DB_TYPE=postgres
    ```
2.  Spin up the PostgreSQL database container:
    ```bash
    docker compose up -d
    ```
3.  Execute the PostgreSQL database migrations to create the tables:
    ```bash
    npm run migration:run
    ```

---

## 4. Running the Test Suite

The project includes unit tests for verifying core business rules, scheduling logic, and status transitions:

*   **Run tests**:
    ```bash
    npm run test
    ```
*   **Run tests with coverage details**:
    ```bash
    npm run test:cov
    ```

---

## 5. Testing the API (Step-by-Step Flow)

Once the server is running, open **[http://localhost:3000/api/docs](http://localhost:3000/api/docs)** in your browser. This opens the interactive Swagger UI.

### Step 5.1: Create a User Profile (Register)
1.  Locate `POST /api/auth/register` (under **Authentication**).
2.  Click **Try it out** and enter an email, password, and name.
3.  Click **Execute**. The response will return the user object (excluding the password).

### Step 5.2: Authenticate (Login)
1.  Locate `POST /api/auth/login`.
2.  Click **Try it out** and enter the registered email and password.
3.  Click **Execute**. The response contains an `accessToken` and `refreshToken`.
4.  **Copy the `accessToken` value**.

### Step 5.3: Authorize Swagger UI
1.  Scroll to the top of the Swagger page and click the green **Authorize** button.
2.  In the field, paste your copied `accessToken` value. *(Note: Swagger automatically handles the Bearer prefix, do not type "Bearer").*
3.  Click **Authorize**, then **Close**. Secured endpoints are now unlocked.

### Step 5.4: Add a Service (Protected)
1.  Locate `POST /api/services` (under **Service Management**).
2.  Click **Try it out** and enter the details:
    ```json
    {
      "title": "Professional Massage",
      "duration": 60,
      "price": 80.00,
      "isActive": true
    }
    ```
3.  Click **Execute**. 
4.  **Copy the generated service `id`** from the JSON response.

### Step 5.5: Create a Customer Booking (Public)
1.  Locate `POST /api/bookings` (under **Booking Management**). Note that this endpoint has no lock icon and is public.
2.  Click **Try it out** and enter details. Paste the service `id` you copied into the `serviceId` field:
    ```json
    {
      "customerName": "John Doe",
      "customerEmail": "johndoe@example.com",
      "customerPhone": "+15550199",
      "serviceId": "PASTE_YOUR_COPIED_SERVICE_ID",
      "bookingDate": "2026-10-24",
      "bookingTime": "14:00",
      "notes": "Prefer quiet room"
    }
    ```
3.  Click **Execute** to successfully book the slot!

### Step 5.6: Test Business Logic Rules
*   **Double-Booking Prevention**: Try executing the exact same booking again. You will receive a `409 Conflict` error.
*   **Date Checks**: Change the `bookingDate` to a past date (e.g. `"2025-01-01"`) and execute. You will receive a `400 Bad Request` validation error.
*   **Status Transition Check**:
    1.  Call `GET /api/bookings` to find the booking.
    2.  Use `PATCH /api/bookings/{id}/cancel` to cancel the booking.
    3.  Try calling `PATCH /api/bookings/{id}/status` with status `"COMPLETED"`. The server will block the request and return a `400 Bad Request` error because cancelled bookings cannot be completed.
