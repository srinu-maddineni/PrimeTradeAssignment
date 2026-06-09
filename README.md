# Primetrade Role-Based Task Management System

This project is a secure, production-grade **REST API with Authentication & Role-Based Access Control (RBAC)** coupled with a modern **React.js Dashboard Frontend** designed as a submission for the Primetrade.ai Backend Developer Intern assignment.

---

## 🚀 Key Features

### 🔒 Backend (Express & Node.js)
* **JWT & Cookie-Based Auth**: Secure authorization using JSON Web Tokens (JWT) stored in HTTP-Only cookies to protect against Cross-Site Scripting (XSS).
* **Role-Based Access Control (RBAC)**: Distinguishes between `user` and `admin` roles, restricting API access using middleware.
* **Email Verification & Password Reset**: Integration with Gmail SMTP for sending 4-digit verification OTP codes and password recovery codes.
* **Input Validation & Sanitization**: Comprehensive field validation on all authentication and CRUD routes utilizing `express-validator`.
* **API Documentation**: Automated, interactive API documentation UI built with Swagger (`swagger-jsdoc` & `swagger-ui-express`) hosted at `/api-docs`.
* **Security Headers**: Integrated `helmet` to manage HTTP security headers and CORS protection.
* **Database Integrations**: Mongoose models representing standard Users and Tasks schemas, featuring custom query DNS workarounds.

### 🎨 Frontend (React.js & Vite)
* **Glassmorphic UI**: Beautiful dark-mode aesthetic with harmonized color palettes, glowing gradients, and smooth animations.
* **Session Management**: Custom Context API (`AuthProvider`) handling auto-login, token caching, registration, and logout.
* **Dynamic Dashboards**:
  * **Admin Console**: Shows system-wide metrics (Total, Completed, Pending tasks, Users), lets admins create/assign tasks to any system user, and update or delete any task.
  * **User View**: Shows personal metrics, personal task checklists, and lets users toggle statuses or manage their own tasks.
* **Responsive Layout**: Designed to adapt across desktop, tablet, and mobile screens.

---

## 📁 Folder Structure

```
primetrade/
├── backend/
│   ├── config/          # Database (db.js) & Mailer (mailer.js) setup
│   ├── controllers/     # Handlers for Auth & Tasks CRUD
│   ├── docs/            # Swagger configuration definitions
│   ├── middlewares/     # JWT Auth, Role check & Error Handling
│   ├── models/          # User and Task Mongoose schemas
│   ├── routes/          # API Route mounting with Swagger JSDoc
│   ├── validators/      # Express validator schemas
│   ├── .env             # Server configurations
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbars, layout structures
│   │   ├── context/     # AuthContext state provider
│   │   ├── pages/       # Login, Register, Verify, Reset & Dashboard
│   │   ├── index.css    # Central typography & theme variables
│   │   └── App.jsx      # Navigation routing & guards
│   ├── index.html       # Font imports & HTML frame
│   ├── vite.config.js   # Dev server forwarding proxy
└── package.json         # Workspace execution scripts
```

---

## 🛠️ Installation & Getting Started

### Local Development
Ensure Node.js (v22+) is installed. Run the following command in the root project folder:

1. **Install all dependencies** (installs root, backend, and frontend dependencies):
   ```bash
   npm run install-all
   ```
2. **Start the application** concurrently (runs Express on port 5000 and Vite React on port 5173):
   ```bash
   npm run dev
   ```
3. Open [http://localhost:5173](http://localhost:5173) in your browser.
4. Access the Swagger documentation playground at [http://localhost:5000/api-docs](http://localhost:5000/api-docs).

---

## 📄 API Endpoints Reference

### Authentication Routing (`/api/v1/auth`)
* `POST /register`: Registers a new user. You can pass `"role": "admin"` to test Admin features.
* `POST /login`: Authenticates credentials, returning a session cookie.
* `POST /logout`: Clears the session cookie.
* `POST /send-otp`: Sends a 4-digit email verification code via SMTP (requires auth).
* `POST /verify-email`: Marks the user account verified (requires auth).
* `POST /send-reset-otp`: Sends a password recovery OTP code to the provided email.
* `POST /reset-password`: Sets a new password matching email + OTP.
* `GET /me`: Returns details of the logged-in user profile.
* `GET /users`: Lists all system users (Admin Only, used to assign tasks).

### Task Routing (`/api/v1/tasks`) (Requires Auth)
* `POST /`: Creates a task. Admins can assign to any user; Users default to themselves.
* `GET /`: Lists tasks (Admins get all; Users get their own). Supports filters (`status`, `priority`, `search` by title) and pagination.
* `GET /:id`: Details of a specific task.
* `PUT /:id`: Updates a task. Users can update their own; Admins can update any.
* `DELETE /:id`: Deletes a task.

---

## 📈 Scalability & Architecture Note

To evolve this monolithic setup into a highly scalable, high-throughput Web3/Enterprise trading intelligence backend, we would implement the following architecture strategies:

### 1. Caching Layer (Redis)
* **Frequent Read Caching**: Trade metrics, catalog listings, and user session caches are stored in a Redis cluster to minimize direct queries to MongoDB.
* **Rate Limiting**: Implement Redis-backed token bucket algorithms to prevent DDoS attacks and control endpoint utilization (e.g. rate limit login/OTP attempts to 5 per IP per minute).

### 2. Database Scale & Indexing
* **Index Optimization**: Create compound indexes in Mongoose on frequently queried fields:
  ```javascript
  taskSchema.index({ assignedTo: 1, status: 1 });
  taskSchema.index({ title: "text" }); // for performant search queries
  ```
* **Read/Write Splitting & Replica Sets**: Route high-frequency write operations to a primary MongoDB node, while scaling read operations across secondary nodes.
* **Sharding**: shard database collections on a shard key (like `userId` or geographical region) to distribute loads across physical nodes.

### 3. Load Balancing & Session Persistence
* **Reverse Proxy / Gateway**: Place Nginx or AWS Application Load Balancer (ALB) in front of api instances.
* **Stateless Instances**: Because JWTs are verified cryptographically in cookies or headers, backend servers are completely stateless, letting us scale horizontal node instances up/down on demand (e.g. via Kubernetes HPA).

### 4. Microservices Migration
When scaling further, separate services into isolated micro-processes communicating asynchronously over a Message Broker (RabbitMQ / Apache Kafka):
* **Auth Service**: Manages accounts, credentials, and verification tokens.
* **Notification Service**: Listens to broker topics (e.g., `user.created`) to send mail/SMS OTPs, removing email overhead from API loops.
* **Task/Workflow Service**: Focuses purely on workflow assignment and status transitions.
