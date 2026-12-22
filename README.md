# 📝 To-Do List Full-Stack App

In this project, I have built a complete, full-stack To-Do list application. 
It serves as a foundational learning project meant to demonstrate how to connect a frontend client to a server that communicates with a database.

## 🚀 Features

- **Authentication System:** Secure user registration and login. Passwords are securely hashed using `bcrypt`, and user sessions are managed via JSON Web Tokens (`jwt`).
- **Role-Based Access Control (RBAC):** Demonstrates administrative (Admin) and standard (User) functionality, enforcing rules and permissions on different operations.
- **Database Integration:** Securely read and write to a database to manage user accounts, tasks, and categories.
- **Session Management:** Utilizes cookies for seamless auth state across the client.

## 💻 Tech Stack

### Backend
* **Node.js** with **Express.js**
* **MySQL2** - For database interactions.
* **jsonwebtoken** & **cookie-parser** - For stateless authentication.
* **bcrypt** - For secure password hashing.

### Frontend
* **HTML5**, **CSS3**, & **Vanilla JavaScript** - For a lightweight, fast, and responsive client side.

## 🏁 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- A running MySQL server


## 📂 Project Overview
- `/controller` - Houses the business logic and route handlers (e.g., `users_C.js`, `categories_C.js`).
- `/public` - Contains the frontend client files (`Home.html`, `register.html`, `script.js`).
- `server.js` - The main entry point for the backend server.

## 🗄️ Database setup (automatic)

On every start the server creates the tables if they are missing and makes sure the
public demo account exists: **demo / demo1234** (a normal user, not an admin, with a few
sample tasks). A brand-new empty MySQL database works without running any SQL by hand.

Environment variables: `HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `SECRET_KEY`, `PORT`.
Set `DB_SSL=true` if your cloud MySQL provider requires SSL.

`GET /ping` also checks the database: `{"db":"ok"}`, or status 503 with `{"db":"down"}`.
