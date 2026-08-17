const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

// Import Routes
const authRoutes = require('./routes/authRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const returnRoutes = require('./routes/returnRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');

const app = express();

// Security & Logging Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Disabled for Leaflet maps and external photo CDNs
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file hosting for uploaded vehicle/license images & frontend static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));

// Global API Rate Limiting
app.use('/api/', apiLimiter);

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/invoices', invoiceRoutes);

// Root API Info & Explorer Endpoint
app.get(['/api', '/api/'], (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'DriveIndia Vehicle Rental Management API Server',
    version: '1.0.0',
    time: new Date().toISOString(),
    documentation: 'DriveIndia API Endpoints Explorer',
    endpoints: {
      health: 'GET /api/health',
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register',
        profile: 'GET/PUT /api/auth/profile'
      },
      vehicles: {
        list: 'GET /api/vehicles',
        details: 'GET /api/vehicles/:id',
        create: 'POST /api/vehicles (Owner Only)',
        update: 'PUT /api/vehicles/:id (Owner Only)',
        delete: 'DELETE /api/vehicles/:id (Owner Only)'
      },
      bookings: {
        list: 'GET /api/bookings',
        create: 'POST /api/bookings',
        details: 'GET /api/bookings/:id'
      },
      owner: {
        dashboard: 'GET /api/owner/dashboard (Owner Only)',
        updateProfile: 'PUT /api/owner/profile (Owner Only)'
      },
      delivery: {
        list: 'GET /api/delivery',
        tracking: 'GET /api/delivery/tracking/:bookingId',
        updateStatus: 'PATCH /api/delivery/:id/status'
      },
      payments: {
        process: 'POST /api/payments/process'
      },
      returns: {
        process: 'POST /api/returns/process'
      },
      invoices: {
        generate: 'GET /api/invoices/:bookingId'
      },
      reviews: {
        list: 'GET /api/reviews/:vehicleId',
        create: 'POST /api/reviews'
      }
    }
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'DriveIndia Vehicle Rental Management API',
    time: new Date().toISOString()
  });
});

// Central Error Handler
app.use(errorHandler);

module.exports = app;
