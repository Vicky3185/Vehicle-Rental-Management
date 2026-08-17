const bcrypt = require('bcryptjs');

/**
 * In-Memory DB Store for production resilience when local Mongo server is unavailable.
 */
class DBMemoryService {
  constructor() {
    this.inMemory = false;
    this.users = [];
    this.owners = [];
    this.vehicles = [];
    this.bookings = [];
    this.payments = [];
    this.notifications = [];
    this.reviews = [];
    this.deliveries = [];
    this.lateCharges = [];
    this.invoices = [];
  }

  setInMemoryMode(status = true) {
    this.inMemory = status;
    console.log(`ℹ️ System running in ${status ? 'IN-MEMORY DB FALLBACK' : 'LIVE MONGODB'} mode.`);
  }

  isInMemoryMode() {
    return this.inMemory;
  }

  // --- Seed Initial Data ---
  async seedInitialData() {
    const salt = await bcrypt.genSalt(10);
    const ownerPassword = await bcrypt.hash('owner123', salt);
    const customerPassword = await bcrypt.hash('customer123', salt);
    const deliveryPassword = await bcrypt.hash('delivery123', salt);

    // Default Owner
    this.owners = [{
      _id: 'owner_1',
      email: 'owner@driveindia.com',
      password: ownerPassword,
      role: 'owner',
      companyName: 'DriveIndia Rentals Ltd.',
      companyLogo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=300&auto=format&fit=crop&q=80',
      ownerName: 'Rajesh Sharma',
      phoneNumber: '+91 98765 43210',
      officeAddress: '124, Connaught Place, Inner Circle, New Delhi, India 110001',
      googleMapLocation: 'https://maps.google.com/?q=28.6315,77.2167',
      latitude: 28.6315,
      longitude: 77.2167,
      businessTiming: 'Mon - Sun: 08:00 AM - 10:00 PM',
      gstNumber: '07AAAAA0000A1Z5',
      companyDescription: 'Premier Indian vehicle rental management platform offering premium cars, SUVs, bikes, and luxury transport options.'
    }];

    // Default Users
    this.users = [
      {
        _id: 'cust_1',
        name: 'Aarav Patel',
        email: 'customer@driveindia.com',
        password: customerPassword,
        role: 'customer',
        phone: '+91 98123 45678',
        address: '45 Lotus Tower, MG Road, Gurgaon',
        drivingLicenseNumber: 'DL-0420190012345',
        drivingLicenseImage: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop&q=80',
        governmentId: 'Aadhar 1234-5678-9012',
        emergencyContact: '+91 98123 99999',
        profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
        isProfileComplete: true,
        profileCompletionPercentage: 100
      },
      {
        _id: 'del_1',
        name: 'Vikram Singh',
        email: 'delivery@driveindia.com',
        password: deliveryPassword,
        role: 'delivery',
        phone: '+91 98112 34567',
        address: 'Delhi Fleet Hub, Depot #3',
        drivingLicenseNumber: 'DL-0120150098765',
        drivingLicenseImage: '',
        governmentId: 'PAN ABCDE1234F',
        emergencyContact: '+91 98112 00000',
        profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
        isProfileComplete: true,
        profileCompletionPercentage: 100
      }
    ];

    // Vehicles Catalog (Authentic Indian Fleet)
    this.vehicles = [
      {
        _id: 'veh_1',
        name: 'Mahindra Scorpio-N Z8L 4x4',
        category: 'SUV',
        brand: 'Mahindra',
        model: '2025 Luxury Top End',
        fuelType: 'Diesel',
        transmission: 'Automatic',
        mileage: '15.4 km/l',
        seats: 7,
        description: 'The Big Daddy of SUVs. Dominating Indian road presence with mHawk 2.0L Diesel engine, 4EXPLOR terrain modes and panoramic sunroof.',
        pricePerDay: 4500,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        totalReviews: 28,
        registrationNumber: 'DL 01 CA 8899',
        currentLocationName: 'Connaught Place Hub',
        lat: 28.6315,
        lng: 77.2167
      },
      {
        _id: 'veh_2',
        name: 'Toyota Fortuner Legender',
        category: 'SUV',
        brand: 'Toyota',
        model: '2024 Dual Tone Edition',
        fuelType: 'Diesel',
        transmission: 'Automatic',
        mileage: '14.2 km/l',
        seats: 7,
        description: 'Unmatched reliability and status symbol. 2.8L turbo diesel producing 500Nm torque with quad-LED headlamps and premium black-maroon interior.',
        pricePerDay: 7500,
        availabilityStatus: 'Booked',
        image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
        rating: 5.0,
        totalReviews: 42,
        registrationNumber: 'DL 03 EX 1001',
        currentLocationName: 'Aerocity Premium Depot',
        lat: 28.5562,
        lng: 77.1200
      },
      {
        _id: 'veh_3',
        name: 'Mahindra Thar LX Hardtop 4WD',
        category: 'SUV',
        brand: 'Mahindra',
        model: '2024 Off-Road Legend',
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '13.0 km/l',
        seats: 4,
        description: 'Iconic 4x4 off-roader with removable hardtop, 18-inch alloy wheels, mechanical locking differential and touch infotainment.',
        pricePerDay: 3800,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&auto=format&fit=crop&q=80',
        rating: 4.8,
        totalReviews: 35,
        registrationNumber: 'HR 26 DQ 5544',
        currentLocationName: 'Gurgaon Cyber Hub',
        lat: 28.4950,
        lng: 77.0890
      },
      {
        _id: 'veh_4',
        name: 'Royal Enfield Himalayan 450',
        category: 'Bike',
        brand: 'Royal Enfield',
        model: '2024 Sherpa Edition',
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '30.0 km/l',
        seats: 2,
        description: 'Liquid-cooled 452cc Sherpa engine built for Ladakh expeditions, featuring Tripper TFT navigation, ride-by-wire and switchable ABS.',
        pricePerDay: 1800,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        totalReviews: 54,
        registrationNumber: 'DL 05 SP 7711',
        currentLocationName: 'Connaught Place Hub',
        lat: 28.6315,
        lng: 77.2167
      },
      {
        _id: 'veh_5',
        name: 'Ather 450X Gen 3.7',
        category: 'Scooter',
        brand: 'Ather',
        model: '2025 EV Smart Scooter',
        fuelType: 'Electric',
        transmission: 'Automatic',
        mileage: '150 km range',
        seats: 2,
        description: 'High performance electric scooter with Warp mode (0-40 km/h in 3.3s), Google Maps touch dashboard, and fast charging support.',
        pricePerDay: 900,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800&auto=format&fit=crop&q=80',
        rating: 4.7,
        totalReviews: 19,
        registrationNumber: 'DL 01 EV 0042',
        currentLocationName: 'Saket City Centre',
        lat: 28.5244,
        lng: 77.2188
      },
      {
        _id: 'veh_6',
        name: 'Maruti Suzuki Swift ZXi+',
        category: 'Car',
        brand: 'Maruti Suzuki',
        model: '2024 Dual Tone AMT',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        mileage: '24.8 km/l',
        seats: 5,
        description: 'India\'s favorite city hatchback with ultra-high fuel efficiency, SmartPlay Pro+ touchscreen, push-button start and LED projector headlamps.',
        pricePerDay: 2200,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&auto=format&fit=crop&q=80',
        rating: 4.6,
        totalReviews: 61,
        registrationNumber: 'DL 08 CF 3322',
        currentLocationName: 'Noida Hub - Sec 18',
        lat: 28.5708,
        lng: 77.3261
      },
      {
        _id: 'veh_7',
        name: 'Force Urbania Luxury Van',
        category: 'Passenger Van',
        brand: 'Force',
        model: '2024 Executive 13 Seater',
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '11.5 km/l',
        seats: 13,
        description: 'Next-gen luxury passenger van with individual reclining seats, dual AC Vents, USB charging points per seat and air suspension.',
        pricePerDay: 8500,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop&q=80',
        rating: 4.9,
        totalReviews: 15,
        registrationNumber: 'DL 01 PA 9900',
        currentLocationName: 'Connaught Place Hub',
        lat: 28.6315,
        lng: 77.2167
      },
      {
        _id: 'veh_8',
        name: 'Tata Yodha 2.0 HD Pickup',
        category: 'Pickup',
        brand: 'Tata',
        model: '2024 Heavy Duty Cargo',
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '13.8 km/l',
        seats: 2,
        description: 'Rugged commercial pickup truck with 2.0-tonne payload capacity, strong leaf spring suspension and high ground clearance.',
        pricePerDay: 3200,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=800&auto=format&fit=crop&q=80',
        rating: 4.5,
        totalReviews: 11,
        registrationNumber: 'DL 1L BB 4040',
        currentLocationName: 'Okhla Industrial Area',
        lat: 28.5282,
        lng: 77.2785
      },
      {
        _id: 'veh_9',
        name: 'Volvo B11R Luxury Sleeper Bus',
        category: 'Bus',
        brand: 'Volvo',
        model: '2024 Multi-Axle Air Suspension',
        fuelType: 'Diesel',
        transmission: 'Automatic',
        mileage: '3.2 km/l',
        seats: 40,
        description: 'Ultra-luxurious long-distance multi-axle bus with full sleeper berths, individual LED entertainment, washroom and air-suspension ride.',
        pricePerDay: 25000,
        availabilityStatus: 'Available',
        image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800&auto=format&fit=crop&q=80',
        rating: 5.0,
        totalReviews: 8,
        registrationNumber: 'DL 01 B 7777',
        currentLocationName: 'ISBT Kashmiri Gate Depot',
        lat: 28.6667,
        lng: 77.2289
      }
    ];

    // Seed Bookings
    const today = new Date().toISOString().split('T')[0];
    this.bookings = [
      {
        _id: 'bk_1',
        bookingNumber: 'BK-2026-90412',
        customer: 'cust_1',
        vehicle: 'veh_2',
        pickupDate: today,
        returnDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        pickupTime: '09:00 AM',
        returnTime: '06:00 PM',
        bookingPurpose: 'Family Outstation Trip to Jaipur',
        location: 'New Delhi to Jaipur',
        description: 'Requires child seat and roof carrier',
        totalDays: 3,
        pricePerDay: 7500,
        estimatedCost: 22500,
        lateCharge: 0,
        paymentStatus: 'Completed',
        bookingStatus: 'In Transit',
        issueDate: today,
        issueTime: '09:00 AM'
      },
      {
        _id: 'bk_2',
        bookingNumber: 'BK-2026-88120',
        customer: 'cust_1',
        vehicle: 'veh_1',
        pickupDate: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
        returnDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
        pickupTime: '10:00 AM',
        returnTime: '10:00 AM',
        bookingPurpose: 'Business Travel',
        location: 'Gurgaon',
        totalDays: 3,
        pricePerDay: 4500,
        estimatedCost: 13500,
        lateCharge: 0,
        paymentStatus: 'Completed',
        bookingStatus: 'Returned',
        issueDate: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
        issueTime: '10:00 AM'
      }
    ];

    // Seed Payments
    this.payments = [
      {
        _id: 'pay_1',
        booking: 'bk_1',
        customer: 'cust_1',
        amount: 22500,
        paymentMethod: 'UPI',
        transactionId: 'UPI-2026072299104',
        status: 'Success',
        paymentDate: new Date()
      },
      {
        _id: 'pay_2',
        booking: 'bk_2',
        customer: 'cust_1',
        amount: 13500,
        paymentMethod: 'Credit Card',
        transactionId: 'TXN-981240129',
        status: 'Success',
        paymentDate: new Date(Date.now() - 86400000 * 5)
      }
    ];

    // Seed Delivery
    this.deliveries = [
      {
        _id: 'del_task_1',
        booking: 'bk_1',
        deliveryPersonName: 'Vikram Singh (Staff ID: DS-104)',
        deliveryPersonPhone: '+91 98112 34567',
        customerName: 'Aarav Patel',
        customerPhone: '+91 98123 45678',
        customerAddress: '45 Lotus Tower, MG Road, Gurgaon',
        pickupLocation: 'DriveIndia Connaught Place Hub, Delhi',
        pickupCoords: { lat: 28.6315, lng: 77.2167 },
        currentCoords: { lat: 28.5800, lng: 77.1600 },
        dropCoords: { lat: 28.4950, lng: 77.0890 },
        deliveryStatus: 'In Transit',
        estimatedArrivalTime: '20 Mins'
      }
    ];

    // Seed Notifications
    this.notifications = [
      {
        _id: 'notif_1',
        recipientRole: 'owner',
        recipientId: 'owner',
        title: 'New Booking Received',
        message: 'Aarav Patel booked Toyota Fortuner Legender for 3 days.',
        type: 'New Booking',
        isRead: false,
        createdAt: new Date()
      },
      {
        _id: 'notif_2',
        recipientRole: 'owner',
        recipientId: 'owner',
        title: 'Payment Successful',
        message: '₹22,500 received via UPI for Booking #BK-2026-90412',
        type: 'Payment Success',
        isRead: true,
        createdAt: new Date()
      }
    ];

    // Seed Reviews
    this.reviews = [
      {
        _id: 'rev_1',
        vehicle: 'veh_1',
        customer: 'cust_1',
        customerName: 'Aarav Patel',
        rating: 5,
        reviewText: 'Scorpio-N was in brand new condition! Clean interior and seamless keyless pickup process. 10/10 experience!',
        date: today
      }
    ];

    // Seed Invoices
    this.invoices = [
      {
        _id: 'inv_1',
        invoiceNumber: 'INV-2026-1001',
        booking: 'bk_1',
        customer: 'cust_1',
        issueDate: today,
        subTotal: 19067,
        gstTax: 3433,
        lateCharge: 0,
        grandTotal: 22500,
        paymentStatus: 'Completed'
      }
    ];
  }

  // --- Helper Getters / Mutators ---
  getOwner() { return this.owners[0]; }
  updateOwner(data) {
    this.owners[0] = { ...this.owners[0], ...data };
    return this.owners[0];
  }

  findUserByEmail(email) {
    const clean = email.toLowerCase().trim();
    if (this.owners[0].email.toLowerCase() === clean) return this.owners[0];
    return this.users.find(u => u.email.toLowerCase() === clean);
  }

  findUserById(id) {
    if (id === this.owners[0]._id) return this.owners[0];
    return this.users.find(u => u._id === id);
  }

  addUser(user) {
    this.users.push(user);
    return user;
  }

  updateUser(id, data) {
    const idx = this.users.findIndex(u => u._id === id);
    if (idx !== -1) {
      this.users[idx] = { ...this.users[idx], ...data };
      return this.users[idx];
    }
    return null;
  }

  getVehicles() { return this.vehicles; }
  getVehicleById(id) { return this.vehicles.find(v => v._id === id); }
  addVehicle(vehicle) {
    this.vehicles.push(vehicle);
    return vehicle;
  }
  updateVehicle(id, data) {
    const idx = this.vehicles.findIndex(v => v._id === id);
    if (idx !== -1) {
      this.vehicles[idx] = { ...this.vehicles[idx], ...data };
      return this.vehicles[idx];
    }
    return null;
  }
  deleteVehicle(id) {
    this.vehicles = this.vehicles.filter(v => v._id !== id);
    return true;
  }

  getBookings() { return this.bookings; }
  getBookingById(id) { return this.bookings.find(b => b._id === id || b.bookingNumber === id); }
  addBooking(booking) {
    this.bookings.push(booking);
    return booking;
  }
  updateBooking(id, data) {
    const idx = this.bookings.findIndex(b => b._id === id || b.bookingNumber === id);
    if (idx !== -1) {
      this.bookings[idx] = { ...this.bookings[idx], ...data };
      return this.bookings[idx];
    }
    return null;
  }

  addPayment(pay) { this.payments.push(pay); return pay; }
  getPayments() { return this.payments; }

  addNotification(notif) {
    notif._id = 'notif_' + (this.notifications.length + 1);
    notif.createdAt = new Date();
    this.notifications.unshift(notif);
    return notif;
  }
  getNotifications() { return this.notifications; }

  addReview(rev) { this.reviews.unshift(rev); return rev; }
  getReviews(vehicleId) {
    if (!vehicleId) return this.reviews;
    return this.reviews.filter(r => r.vehicle === vehicleId);
  }

  getDeliveries() { return this.deliveries; }
  getDeliveryByBooking(bookingId) { return this.deliveries.find(d => d.booking === bookingId); }
  updateDelivery(id, data) {
    const idx = this.deliveries.findIndex(d => d._id === id || d.booking === id);
    if (idx !== -1) {
      this.deliveries[idx] = { ...this.deliveries[idx], ...data };
      return this.deliveries[idx];
    }
    return null;
  }

  addLateCharge(lc) { this.lateCharges.push(lc); return lc; }
  getLateCharges() { return this.lateCharges; }

  addInvoice(inv) { this.invoices.push(inv); return inv; }
  getInvoiceByBooking(bookingId) { return this.invoices.find(i => i.booking === bookingId); }
}

const instance = new DBMemoryService();
module.exports = instance;
