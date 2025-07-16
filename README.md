# VakileTo API Documentation

Welcome to the **VakileTo** REST API documentation. This project is a legal services platform where clients can connect with lawyers to get advice, discuss legal issues, and submit documents for review.

---

## ✨ Table of Contents

* [Overview](#overview)
* [Authentication System](#authentication-system)
* [Ticket System & Workflow](#ticket-system--workflow)
* [Ticket Phases](#ticket-phases)
* [API Endpoints](#api-endpoints)
* [Article Management](#article-management)
* [Lists (Cities and Fields)](#lists-cities-and-fields)
* [Profiles](#profiles)
* [Swagger & Schema Access](#swagger--schema-access)

---

## ℹ️ Overview

VakileTo connects clients with lawyers in a structured and progressive support system. This API is powered by **Django REST Framework**, **Simple JWT**, and **Redis** (for message storage and tracking).

The two major components are:

* **Authentication** via OTP (phone-number-based)
* **Tickets** system with messaging and controlled phases

---

## 🔐 Authentication System

VakileTo uses a **passwordless** authentication flow with **OTP-based login and registration**.

### Flow:

#### Registration:

1. `POST /accounts/register/` - Sends user info and stores it in the session.
2. `POST /accounts/otp-confirm/` - Verifies OTP and creates the user.

#### Login:

1. `POST /accounts/login/` - Sends OTP to the phone number.
2. `POST /accounts/otp-confirm/` - Verifies and returns JWT tokens.

### Session-Based OTP:

* OTPs are stored in Django session temporarily.
* Access/refresh tokens are only issued after OTP verification.

### Permissions:

* `IsAuthenticated`: Only for logged-in users
* `IsNotAuthenticated`: Only for anonymous users
* `HasOTPData`: Ensures OTP and action are in session

---

## 💼 Ticket System & Workflow

Tickets represent private conversations between clients and lawyers. All communication (messages, attachments) happens inside a ticket.

Each ticket has:

* A `status`: open / closed / expired / agreement
* A `phase`: FREE\_CHAT / LEGAL\_ADVICE / DOCUMENT\_REVIEW
* Expiry (default 3 days)
* Redis message thread

### Endpoints:

* `POST /tickets/create/`
* `GET/POST/DELETE /tickets/{ticket_id}/messages/`
* `GET /tickets/my-tickets/`
* `POST /tickets/{ticket_id}/advance-phase/`
* `POST /tickets/{ticket_id}/update-status/`

### Attachments:

* Clients can send files in `DOCUMENT_REVIEW` phase only
* Max 3 attachments per ticket

---

## ✅ Ticket Phases

1. **FREE\_CHAT**

   * Both sides can send **one message**
   * No attachments allowed
   * Purpose: Quick intro/preview

2. **LEGAL\_ADVICE**

   * Starts after client payment (`paid_for_advice=True`)
   * Free-form chat allowed (text only)

3. **DOCUMENT\_REVIEW**

   * Starts after second payment (`paid_for_document=True`)
   * Client can upload up to 3 files
   * Lawyer can inspect docs and discuss further

### Transitions:

Only the **lawyer** can change the phase using:

* `POST /tickets/{ticket_id}/advance-phase/`

### Status Management:

Lawyers can update the ticket status using:

* `POST /tickets/{ticket_id}/update-status/`

---

## 📃 API Endpoints

Here are the core endpoints based on the [OpenAPI Schema](./schema.yaml):

### Accounts:

* `POST /accounts/register/`
* `POST /accounts/login/`
* `POST /accounts/otp-confirm/`
* `GET /accounts/my-profile/`
* `PATCH /accounts/my-profile/`
* `GET /accounts/lawyer-profiles/`
* `GET /accounts/lawyer-profiles/{id}/`

### Tickets:

* `POST /tickets/create/`
* `GET /tickets/my-tickets/`
* `GET|POST|DELETE /tickets/{ticket_id}/messages/`
* `POST /tickets/{ticket_id}/advance-phase/`
* `POST /tickets/{ticket_id}/update-status/`

---

## 📄 Article Management

Admin users can create informative articles:

* `GET /articles/`
* `GET /articles/{id}/`

---

## 🌐 Lists (Cities and Fields)

Used for dynamic dropdowns in frontend:

* `GET /lists/cities/` - Returns a dict: `{ "Province": ["City1", "City2"] }`
* `GET /lists/fields/` - Returns all legal fields/categories

---

## 👤 Profiles

### Lawyer Profiles:

* Include license, city, experience, rating, etc.
* Can be searched by county, field, experience, and name

### Client Profiles:

* Simplified compared to lawyers

### Reviews:

* Clients can leave ratings via a separate `Rating` model (1-5 stars + text)

---

## 🖋️ Swagger & Schema Access

* OpenAPI JSON: `/api/schema/`
* Swagger UI: `/api/schema/swagger-ui/`
* ReDoc: `/api/schema/redoc/`

Use these for full inspection and testing.

---

## ⚙️ Developer Notes

* Messaging stored in Redis for performance
* OTPs and ticket-phase logic are all enforced server-side
* Caching used for cities/fields with no expiration
* All access is JWT-secured


