# Smart Parking Management System

A full-stack web application that helps users view parking slot availability, book parking spaces, and check their booking history. It also provides an admin dashboard to monitor users, parking slots, recent activity, and booking reports.

## Features

### User
- User registration and login
- Save and display vehicle details
- View available and occupied parking slots
- Select a parking slot
- Choose daily or monthly pricing
- Generate a UPI payment QR code
- View booking history
- Generate a booking receipt

### Admin
- Admin login
- View parking slot status
- Update individual slot availability
- Reset all parking slots
- View registered users
- View recent parking activity
- View booking count and revenue report

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Other packages:** `mysql2`, `bcrypt`, `cors`
- **QR code:** QRCode JavaScript library used by the frontend

## Project Structure

```text
project/
├── backend/
│   ├── db.js
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── smart_parking.sql
└── frontend/
    ├── admin_dashboard.html
    ├── admin_login.html
    ├── index.html
    ├── script.js
    ├── style.css
    └── logo.png
```

## Requirements

Install the following before running the project:

- Node.js and npm
- MySQL or XAMPP (with MySQL/phpMyAdmin)
- A modern web browser

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd YOUR_REPOSITORY_FOLDER
```

Replace the URL and folder name with your actual GitHub repository details.

### 2. Set up the database

1. Start Apache and MySQL from XAMPP (or start your MySQL server).
2. Open phpMyAdmin at `http://localhost/phpmyadmin`.
3. Import `backend/smart_parking.sql`.
4. The SQL file creates the `smart_parking` database and its tables.

The backend database configuration is in `backend/db.js`. The current local configuration uses:

- Host: `localhost`
- User: `root`
- Password: empty (default local XAMPP configuration)
- Database: `smart_parking`

Change these settings to match your own local MySQL configuration. Do not commit real database passwords.

### 3. Install backend dependencies

Open a terminal in the repository root and run:

```bash
cd backend
npm install
```

### 4. Start the backend server

```bash
npm start
```

The API server runs at:

```text
http://localhost:3001
```

### 5. Open the frontend

Open `frontend/index.html` in your browser to access the user interface.

Open `frontend/admin_login.html` to access the admin login page.

The frontend currently sends API requests to `http://localhost:3001/api`. If you change the backend host or port, update the API URL in the frontend JavaScript files.

## API Overview

The backend currently provides these API routes:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/register` | Register a user |
| POST | `/api/login` | User login |
| GET | `/api/slots` | Get parking slots |
| POST | `/api/book` | Book a parking slot |
| GET | `/api/bookings/:email` | Get a user's bookings |
| POST | `/api/payment/status` | Simulated payment status |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/users` | Get registered users |
| POST | `/api/admin/slot/update` | Update slot status |
| POST | `/api/admin/reset-slots` | Reset all slots |
| GET | `/api/admin/recent-activity` | Get recent activity |
| GET | `/api/admin/reports` | Get booking and revenue report |

## Important Notes

- The payment status endpoint is a **simulation** and does not verify an actual UPI payment.
- The application is configured for local development. The frontend API URLs and MySQL settings may need changes on another computer.
- Add proper admin authentication and authorization, server-side booking validation, and production payment-gateway verification before deploying this application for real users.
- Never publish real credentials, personal data, or payment secrets in a public repository.

## Future Enhancements

- Integrate a verified payment gateway.
- Add secure admin authentication and role-based authorization.
- Prevent double booking using server-side availability checks and database transactions.
- Add booking cancellation and booking expiry.
- Add live slot updates.
- Deploy the frontend, backend, and database using production hosting services.

## Author

Add your name and GitHub profile here.

- **Name:** sakshi pandurang sangale
- **GitHub:** https://github.com/sakshisangale08?tab=repositories

---

If you find this project useful, feel free to explore the code and suggest improvements.
