# 🚗 Vehicle Rental Management System

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-v4.19+-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

An enterprise-grade, full-stack **Vehicle Rental Management System** designed for customers, vehicle owners, and administrators. The platform enables vehicle reservations, real-time tracking, automated invoicing, delivery dispatch, return workflows, and analytics with a responsive interface.

---

## 📑 Table of Contents

- [🌟 Features](#-features)
  - [Customer Features](#customer-features)
  - [Fleet Owner & Admin Features](#fleet-owner--admin-features)
  - [Security & Architecture](#security--architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [📂 Project Directory Structure](#-project-directory-structure)
- [🚀 Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Database Seeding](#database-seeding)
  - [Running the Application](#running-the-application)
- [🔌 API Documentation](#-api-documentation)
- [💻 Frontend Pages](#-frontend-pages)
- [🛡️ Security Best Practices](#️-security-best-practices)
- [👥 Contributing](#-contributing)
- [📄 License](#-license)

---

## 🌟 Features

### Customer Features
- 🔐 **Authentication & Profiles**: Secure JWT-based registration, login, profile updates, and avatar support.
- 🚘 **Vehicle Catalog & Exploration**: Search and filter vehicles by category (Sedan, SUV, Luxury, Bike, Electric), transmission, fuel type, seating capacity, and price range.
- 📅 **Dynamic Booking Flow**: Real-time availability checks, date pickers, automated duration and pricing calculation.
- 💳 **Billing & Payments**: Automated invoice generation, breakdown of taxes/charges, payment simulator, and downloadable receipts.
- 📍 **Real-Time Tracking & Delivery**: Track vehicle delivery status with simulated live telemetry and route updates.
- ⭐ **Reviews & Ratings**: Submit ratings and feedback for rented vehicles.
- 🔔 **Notifications**: Instant alerts for booking confirmations, delivery status updates, and invoice receipts.
- 🌓 **Dark / Light Mode**: Seamless theme switching with persistent local storage preferences.

### Fleet Owner & Admin Features
- 📊 **Analytics Dashboard**: Real-time metrics on total revenue, fleet utilization, active rentals, and pending requests.
- 🚙 **Fleet Management**: Add, update, view, and retire vehicles with detailed technical specs and pricing.
- 📋 **Booking Administration**: Approve, inspect, complete, or cancel bookings with automated status transitions.
- 🚚 **Delivery & Return Operations**: Dispatch vehicles, manage handover checklists, track late returns, and apply late charges.
- 👥 **User Management**: View customer and owner accounts, monitor rental activities, and manage platform roles.

### Security & Architecture
- **JWT Authentication** with Bearer Token validation and role-based access control (`customer`, `owner`, `admin`).
- **Data Protection**: Password hashing with `bcryptjs`.
- **API Security**: `helmet` headers, CORS configuration, and `express-rate-limit` against brute-force attacks.
- **In-Memory & Dedicated DB**: Built-in support for MongoDB Atlas / Local MongoDB, with fallback to `mongodb-memory-server` for zero-setup local development.
- **WebSocket & Polling Integration**: Real-time notifications and telemetry updates.

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) & [mongodb-memory-server](https://github.com/nodkz/mongodb-memory-server)
- **Authentication**: [jsonwebtoken (JWT)](https://jwt.io/), [bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **Security**: [Helmet](https://helmetjs.github.io/), [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit), [CORS](https://github.com/expressjs/cors)
- **Real-Time**: [ws / WebSocket](https://github.com/websockets/ws)

### Frontend
- **Structure**: Semantic HTML5
- **Styling**: Vanilla CSS3 (Custom Design System, CSS Variables, Glassmorphism, Responsive Grid & Flexbox)
- **Client Logic**: Vanilla JavaScript (Modular ES6+, Fetch API, Event Handling)
- **Icons & Fonts**: Font Awesome & Google Fonts (Inter / Outfit)

---

## 📂 Project Directory Structure

```text
Vehicle Rental Management/
│
├── backend/
│   ├── config/             # DB & server configurations
│   ├── controllers/        # Express route controller logic
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── deliveryController.js
│   │   ├── invoiceController.js
│   │   ├── notificationController.js
│   │   ├── ownerController.js
│   │   ├── paymentController.js
│   │   ├── returnController.js
│   │   ├── reviewController.js
│   │   └── vehicleController.js
│   ├── database/           # DB connection & seed scripts
│   ├── middleware/         # Auth, error handling, rate limiting & validators
│   ├── models/             # Mongoose schemas (User, Vehicle, Booking, Invoice, etc.)
│   ├── notifications/      # Notification dispatch services
│   ├── routes/             # RESTful API route endpoints
│   ├── services/           # Business logic, tracking, memory DB & invoices
│   ├── socket/             # WebSocket handlers for live updates
│   ├── utils/              # Helper utilities & database seed data
│   ├── .env.example        # Environment variable template
│   ├── app.js              # Express app initialization
│   ├── package.json        # Backend dependencies & scripts
│   ├── postman_collection.json # API endpoints Postman collection
│   └── server.js           # Server entrypoint
│
├── frontend/
│   ├── css/
│   │   ├── main.css        # Core design tokens, theme & base styles
│   │   ├── components.css  # Buttons, cards, modals, navigation & forms
│   │   ├── pages.css       # Page-specific layout styles
│   │   ├── catalog.css     # Vehicle catalog styles
│   │   ├── dashboard.css   # Admin & Owner dashboard styling
│   │   └── tracking.css    # Real-time vehicle tracking UI
│   ├── js/
│   │   ├── api.js          # Unified API HTTP client
│   │   ├── app.js          # App lifecycle & core listeners
│   │   ├── auth.js         # Authentication logic & token management
│   │   ├── booking.js      # Booking flow & checkout calculations
│   │   ├── catalog.js      # Filter & search controllers
│   │   ├── dashboard.js    # Admin & metrics charts handler
│   │   ├── delivery.js     # Delivery dispatcher logic
│   │   ├── invoice.js      # Invoice rendering & receipt printing
│   │   ├── theme.js        # Light/Dark mode switcher
│   │   ├── toast.js        # Notification toast engine
│   │   ├── tracking.js     # Live tracking telemetry simulator
│   │   └── vehicles.js     # Vehicle detail and card renderers
│   ├── index.html          # Landing & Home page
│   ├── vehicles.html       # Fleet browsing & filter catalog
│   ├── vehicle-details.html# Single vehicle view & booking trigger
│   ├── booking.html        # Booking checkout & confirmation
│   ├── booking-history.html# User past & active bookings
│   ├── login.html          # User login
│   ├── register.html       # New account registration
│   ├── profile.html        # User profile & preferences
│   ├── admin.html          # Administrator & Fleet management hub
│   ├── about.html          # About company
│   ├── contact.html        # Contact & support page
│   └── 404.html            # Error page
│
├── .gitignore              # Git ignore configuration
├── package.json            # Root launcher script configuration
└── README.md               # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.x or higher)
- [npm](https://www.npmjs.com/) (version 9.x or higher)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Vicky3185/Vehicle-Rental-Management.git
   cd Vehicle-Rental-Management
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

### Environment Variables

Create a `.env` file in the `backend/` directory:
```bash
cp .env.example .env
```

Configure your environment settings:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/antigravity_rental
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=30d
```
*(Note: If no local MongoDB is running, the backend automatically uses `mongodb-memory-server` for seamless zero-setup testing!)*

### Database Seeding

Populate the database with sample vehicles, users, and admin credentials:
```bash
cd backend
npm run seed
```

Default credentials created by seeder:
- **Admin**: `admin@antigravity.com` / `Admin@123`
- **Customer**: `john@example.com` / `Customer@123`
- **Owner**: `owner@example.com` / `Owner@123`

### Running the Application

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm start
   ```
   The backend API will run on `http://localhost:5000`.

2. **Open Frontend**:
   Open `frontend/index.html` in your favorite web browser or serve it using Live Server / any static file server:
   ```bash
   # Using npx serve or Live Server in VS Code
   npx serve frontend -p 3000
   ```
   Access the web app at `http://localhost:3000`.

---

## 🔌 API Documentation

| Module | Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Register new user account | Public |
| **Auth** | `POST` | `/api/auth/login` | Login user & return JWT token | Public |
| **Auth** | `GET` | `/api/auth/me` | Get current logged-in user profile | Private |
| **Vehicles** | `GET` | `/api/vehicles` | List all vehicles (supports filtering) | Public |
| **Vehicles** | `GET` | `/api/vehicles/:id` | Get vehicle details by ID | Public |
| **Vehicles** | `POST` | `/api/vehicles` | Create new vehicle listing | Owner / Admin |
| **Vehicles** | `PUT` | `/api/vehicles/:id` | Update vehicle details & availability | Owner / Admin |
| **Vehicles** | `DELETE`| `/api/vehicles/:id` | Remove vehicle listing | Admin |
| **Bookings** | `POST` | `/api/bookings` | Create a new vehicle booking | Customer |
| **Bookings** | `GET` | `/api/bookings/my` | Get current user's booking history | Customer |
| **Bookings** | `PUT` | `/api/bookings/:id/status`| Update booking status | Owner / Admin |
| **Invoices** | `GET` | `/api/invoices/:id` | Fetch booking invoice details | Private |
| **Tracking** | `GET` | `/api/tracking/:bookingId` | Get vehicle live location & telemetry | Private |
| **Admin** | `GET` | `/api/admin/metrics` | Fetch dashboard analytics & stats | Admin |
| **Notifications**| `GET` | `/api/notifications` | Fetch unread notifications | Private |

*(A complete Postman collection is included in [`backend/postman_collection.json`](backend/postman_collection.json).)*

---

## 💻 Frontend Pages

- **Home (`index.html`)**: Hero showcase, popular vehicle carousel, how it works, and customer reviews.
- **Fleet Catalog (`vehicles.html`)**: Interactive vehicle search, category tabs, price slider, and filter grid.
- **Vehicle Details (`vehicle-details.html`)**: Specification breakdowns, high-res photos, availability calendar, and direct booking trigger.
- **Booking Flow (`booking.html`)**: Rental date selector, insurance/addon options, pricing summary, and confirmation.
- **User Dashboard (`booking-history.html`, `profile.html`)**: Past & active rentals, live telemetry tracking, invoice downloads, and profile settings.
- **Admin Hub (`admin.html`)**: Fleet management, booking approvals, revenue charts, and platform configuration.

---

## 🛡️ Security Best Practices

- **Strict Validation**: All endpoints sanitize input using custom middleware validators.
- **Protected Secrets**: Sensitive keys are loaded exclusively from `.env` files and never committed to version control.
- **Token Security**: Tokens are validated on every authenticated request with expiry enforcement.
- **Error Handling**: Centralized error middleware prevents stack trace leakage in production.

---

## 👥 Contributing

1. Fork the Project (`https://github.com/Vicky3185/Vehicle-Rental-Management/fork`)
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  Developed by <a href="https://github.com/Vicky3185"><strong>Vignesh (Vicky3185)</strong></a>
</p>
