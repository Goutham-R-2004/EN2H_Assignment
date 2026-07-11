# Software Requirements Specification (SRS)
## Booking Platform REST API

---

## 1. Introduction

### 1.1 Purpose
This document provides a comprehensive description of the software requirements for the **Booking Platform REST API**. It details the functional and non-functional requirements, data models, business rules, and interface designs to guide the development and validation of the application.

### 1.2 Scope
The Booking Platform is a backend REST API developed using **NestJS** and **TypeScript**. The system provides two main logical components:
1.  **Service Catalog Management**: Allows authenticated administrators to define, update, and manage services offered.
2.  **Booking Engine**: Allows public customers to schedule service bookings while enforcing resource allocation constraints (no double-bookings, no past dates).

### 1.3 Definitions, Acronyms, and Abbreviations
*   **API**: Application Programming Interface
*   **JWT**: JSON Web Token
*   **REST**: Representational State Transfer
*   **CRUD**: Create, Read, Update, Delete
*   **DTO**: Data Transfer Object
*   **ORM**: Object-Relational Mapping (TypeORM)

---

## 2. Overall Description

### 2.1 Product Perspective
This system acts as a standalone backend application that exposes secure REST endpoints. It supports database migrations and works with either an SQLite database (for local running) or a PostgreSQL database (preferred for production). It integrates with Swagger to provide interactive API documentation.

### 2.2 Product Functions
*   **Authentication Module**: User registration, login, token refresh, and logout.
*   **Service Module**: Create service, update service details, deactivate/delete services, and query services (individual lookup or list).
*   **Booking Module**: Create booking (public), list all bookings (paginated, searchable, filterable), update booking status, cancel booking, and delete booking.

### 2.3 User Classes and Characteristics
*   **Public Customers**: Unauthenticated users who view active services and schedule appointments.
*   **Administrators**: Authenticated business owners who configure the services, manage customer bookings, and handle status updates.

### 2.4 Operating Environment
*   **Runtime**: Node.js (v18+)
*   **Framework**: NestJS (v11.x)
*   **Databases**: PostgreSQL (v15+) or SQLite (v3)

---

## 3. System Features & Functional Requirements

### 3.1 Feature 1: Authentication System (JWT)
#### 3.1.1 Description
Users must be able to securely register accounts and log in to obtain access and refresh tokens.

#### 3.1.2 Functional Requirements
*   **REQ-1.1 (Register)**: System must accept Name, Email, and Password. It must hash the password using bcrypt before saving. It must reject duplicate emails.
*   **REQ-1.2 (Login)**: System must authenticate credentials and return a short-lived Access Token (15m) and a long-lived Refresh Token (7d).
*   **REQ-1.3 (Token Refresh)**: System must rotate both access and refresh tokens when a valid refresh token is submitted. It must store a hashed copy of the active refresh token in the database to prevent replay attacks.
*   **REQ-1.4 (Logout)**: System must invalidate the active refresh token upon request.

---

### 3.2 Feature 2: Service Catalog Management
#### 3.2.1 Description
Allows management of services offered on the booking platform.

#### 3.2.2 Service Model Attributes
*   `id`: UUID (Primary Key)
*   `title`: String (Required)
*   `description`: Text (Optional)
*   `duration`: Integer (Minutes, Required, Positive)
*   `price`: Decimal (Required, Non-negative)
*   `isActive`: Boolean (Default: true)

#### 3.2.3 Functional Requirements
*   **REQ-2.1 (Auth Protection)**: Only authenticated users can Create, Update, or Delete services.
*   **REQ-2.2 (Creation/Update Validation)**: Price must be non-negative, and duration must be a positive integer.
*   **REQ-2.3 (Listing)**: Public users can list only `isActive = true` services by default. Authenticated users can list all services.

---

### 3.3 Feature 3: Booking Engine & Scheduling
#### 3.3.1 Description
Handles customer appointments while enforcing scheduling integrity.

#### 3.3.2 Booking Model Attributes
*   `id`: UUID (Primary Key)
*   `customerName`: String (Required)
*   `customerEmail`: String (Required, Format: Email)
*   `customerPhone`: String (Required)
*   `serviceId`: UUID (Foreign Key linking to Service)
*   `bookingDate`: Date (Format: YYYY-MM-DD)
*   `bookingTime`: String (Format: HH:MM, 24-Hour)
*   `status`: Enum (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`)
*   `notes`: Text (Optional)

#### 3.3.3 Business Rules
*   **REQ-3.1 (Service Check)**: Booking must link to a valid service, and the service must be `isActive = true`.
*   **REQ-3.2 (Future Date Validation)**: Booking date cannot be in the past.
*   **REQ-3.3 (Double-Booking Prevention)**: Rejects bookings that share the same `serviceId`, `bookingDate`, and `bookingTime` slot (excludes bookings with `CANCELLED` status).
*   **REQ-3.4 (Status Transitions)**: A booking with a status of `CANCELLED` cannot be changed to `COMPLETED`.
*   **REQ-3.5 (Search, Filter, Pagination)**: The booking list must support page-based pagination, status filtering, and search indexing (matching customer details or service title).

---

## 4. Non-Functional Requirements

### 4.1 Security Requirements
*   Passwords must never be stored in plain text.
*   Tokens must use HMAC SHA256 signatures.
*   Route guards must block unauthenticated access to administrative endpoints.

### 4.2 Software Quality Attributes
*   **Maintainability**: Codebase must follow NestJS modular structural design.
*   **Portability**: Configured to work seamlessly on SQLite or PostgreSQL via environment variable toggles.
