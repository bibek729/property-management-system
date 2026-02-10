# 🏢 Property Management System

A web app built with **Node.js**, **Express**, and **Drizzle ORM** for managing users, properties, tenants, owners, rental agreements, and maintenance requests.

---

## 📦 Tech Stack

- **Node.js** + **Express**
- **PostgreSQL** (via [postgres.js](https://github.com/porsager/postgres))
- **Drizzle ORM** for typed SQL queries
- **Passport.js** with `passport-jwt` strategy
- **JWT-based authentication** (stateless)
- **Zod** for input validation
- **TypeScript** (with `tsx` for fast development)
- **dotenv** for environment variable management
- **helmet** for basic HTTP security headers

---

## 🚀 Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/your-username/property-management-system.git
cd property-management-system
npm install
```

### 2. Setup environment variables

Create a `.env` file based on the example:

```bash
cp .env.example .env
```

Update the `DATABASE_URL` to your PostgreSQL connection string:

```
DATABASE_URL=postgres://<user>:<password>@<host>:<port>/<database>
JWT_SECRET=your-secure-jwt-secret
CLIENT_URL=http://localhost:3002
```

---

## 📂 Project Structure

```
src/
├── controllers/      # Route handlers (auth, users, etc.)
├── db/               # Drizzle schema & database config
├── middlewares/      # Auth and validation middlewares
├── routes.ts         # Express routes
├── index.ts          # Main entry point
├── config/           # Passport JWT strategy config
└── validation/       # Zod schemas
```

---

## 🔧 Available Scripts

| Command             | Description                                |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Run in development mode with file watching |
| `npm run start`     | Run in production mode                     |
| `npm run typecheck` | Run TypeScript type checks only            |

---

## 🧪 Testing (Manual)

Use tools like Postman or cURL:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "securepass",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "securepass"
  }'

# Get current user (replace TOKEN)
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🗃️ Migrations

This project uses **Drizzle Kit** for schema management.

```bash
# Push schema changes to the database
npx drizzle-kit push
```

Make sure `DATABASE_URL` is set in `.env` file.
