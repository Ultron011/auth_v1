# Auth Dojo 🥋

A robust, production-ready authentication system built entirely from scratch. This project demonstrates deep comprehension of web security, session management, and server-side rendering without relying on heavy frontend frameworks or external Auth providers.

## 🚀 Tech Stack

*   **Backend:** [Bun](https://bun.sh/) (Runtime & HTTP Server)
*   **Frontend:** [HTMX](https://htmx.org/) (SPA-like reactivity with zero client-side JS) + Pure CSS
*   **Database:** PostgreSQL (Running via Docker Compose)
*   **DB Client:** [`postgres.js`](https://github.com/porsager/postgres)
*   **Tokens:** [`jose`](https://github.com/panva/jose) (JWT generation & verification)

## 🔐 Security & Architectural Features

*   **Stateless/Stateful Hybrid Auth:** Uses short-lived JWTs (Access Tokens) for fast, stateless verification, and long-lived Refresh Tokens stored in the database for secure session revocation.
*   **XSS Protection:** Tokens are exclusively transported via `HttpOnly`, `SameSite=Strict` cookies, rendering them invisible to malicious JavaScript.
*   **Argon2 Hashing:** Passwords are mathematically hashed and salted using Bun's native crypto engine before ever touching the database.
*   **Anti-Enumeration:** Login flows return identical generic errors for both wrong emails and wrong passwords to prevent user enumeration attacks.
*   **SQL Injection Prevention:** All database queries utilize tagged template literals (`sql\`...\``) for automatic sanitization.
*   **Device Tracking:** Extracts and stores `User-Agent` metadata for session monitoring.
*   **Custom SSR Engine:** A lightweight, custom-built Server-Side Rendering utility that injects HTML fragments into a master layout.

## 📂 Project Structure

```text
├── src/
│   ├── db/
│   │   ├── index.ts        # Database connection pool
│   │   └── schema.sql      # PostgreSQL tables (users, sessions)
│   ├── routes/
│   │   └── auth.ts         # Authentication controllers & business logic
│   ├── utils/
│   │   └── render.ts       # Custom SSR string-replacement engine
│   ├── views/
│   │   ├── base.html       # Master HTML layout & CSS styling
│   │   ├── register.html   # HTMX Registration fragment
│   │   ├── login.html      # HTMX Login fragment
│   │   └── dashboard.html  # Protected VIP room fragment
│   └── index.ts            # Bun.serve entry point & routing
├── docker-compose.yml      # PostgreSQL & Adminer container config
├── .env.example            # Environment variables template
└── package.json            # Project metadata & dependencies
```

## 🛠️ Getting Started

### Prerequisites
*   [Bun](https://bun.sh/) installed (`curl -fsSL https://bun.sh/install | bash`)
*   [Docker](https://www.docker.com/) & Docker Compose installed

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd auth-dojo
   ```

2. **Install dependencies:**
   ```bash
   bun install
   ```

3. **Set up Environment Variables:**
   Copy the example file and fill in your secure secrets.
   ```bash
   cp .env.example .env
   ```

4. **Start the Database:**
   Spin up PostgreSQL and Adminer (DB GUI) in the background.
   ```bash
   docker-compose up -d
   ```

5. **Initialize the Database Schema:**
   Pipe the schema directly into your running PostgreSQL container (ensure your container name matches `axol_v12-db-1` or update accordingly).
   ```bash
   docker exec -i axol_v12-db-1 psql -U admin -d auth_dojo < src/db/schema.sql
   ```

6. **Start the Server:**
   ```bash
   bun run src/index.ts
   ```

7. **Visit the Dojo:**
   Open your browser and navigate to `http://localhost:3000`. 
   *(You can also view your database visually by navigating to `http://localhost:8080` via Adminer).*

---
*Built with grit, Socratic questioning, and extreme attention to detail.*