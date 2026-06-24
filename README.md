# UserBase — User Management Web App

A simple full-stack app to **add** and **view** users.

**Stack:** HTML · CSS · JavaScript → Spring Boot (Java 17) → MySQL

---

## Project Structure

```
userapp/
├── backend/                    ← Spring Boot project
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/example/userapp/
│       │   ├── UserAppApplication.java
│       │   ├── controller/UserController.java
│       │   ├── model/User.java
│       │   ├── repository/UserRepository.java
│       │   └── service/UserService.java
│       └── resources/
│           └── application.properties
│
└── frontend/                   ← Static HTML/CSS/JS
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

---

## Prerequisites

| Tool        | Version   |
|-------------|-----------|
| Java JDK    | 17+       |
| Maven       | 3.8+      |
| MySQL       | 8.x       |
| Any browser | Modern    |

---

## Setup & Run

### 1. MySQL

Make sure MySQL is running and the credentials match:
- **Username:** root
- **Password:** root

The database `userapp_db` will be **created automatically** by Spring Boot on first run.

### 2. Start the Backend

```bash
cd backend
mvn spring-boot:run
```

The server starts at **http://localhost:8080**

### 3. Open the Frontend

Just open `frontend/index.html` directly in your browser:

```
frontend/index.html   ← double-click or open with Live Server
```

No web server needed for the frontend — it talks to the backend via `fetch()`.

---

## REST API Endpoints

| Method | URL                  | Description       |
|--------|----------------------|-------------------|
| POST   | `/api/users`         | Add a new user    |
| GET    | `/api/users`         | Get all users     |
| GET    | `/api/users/{id}`    | Get user by ID    |
| DELETE | `/api/users/{id}`    | Delete a user     |

### Sample POST body (`/api/users`):
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123",
  "address": "42 MG Road, Bengaluru"
}
```

---

## Features

- **Add User** — form with client-side + server-side validation
- **View Users** — table with live search by name/email
- **Delete User** — confirmation modal before deletion
- Duplicate email detection
- Auto-creates the MySQL database and `users` table

---

## Troubleshooting

| Problem                        | Fix                                                         |
|-------------------------------|-------------------------------------------------------------|
| `Connection refused`           | Make sure Spring Boot is running (`mvn spring-boot:run`)   |
| `Access denied for user root`  | Check MySQL password in `application.properties`           |
| CORS error in browser          | `@CrossOrigin(origins = "*")` is already set in controller |
| Port conflict                  | Change `server.port` in `application.properties`           |
