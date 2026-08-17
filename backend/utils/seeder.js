const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

const seedData = async () => {
  try {
    let existingAdmin = await User.findOne({ email: 'admin@gmail.com' });
    if (!existingAdmin) {
      const oldAdmin = await User.findOne({ email: 'admin@antigravity.com' }) || await User.findOne({ role: 'admin' });
      if (oldAdmin) {
        oldAdmin.email = 'admin@gmail.com';
        oldAdmin.password = '123456';
        await oldAdmin.save();
        console.log('[SEED] Admin updated: admin@gmail.com / 123456');
      } else {
        await User.create({
          name: 'Antigravity Admin',
          email: 'admin@gmail.com',
          password: '123456',
          phone: '+91 9876543210',
          role: 'admin',
          address: 'HQ Antigravity Tech Park, Bengaluru',
          identityType: 'Licence',
          identityNumber: 'KA-01-2022-998877',
        });
        console.log('[SEED] Admin user created: admin@gmail.com / 123456');
      }
    } else {
      existingAdmin.password = '123456';
      await existingAdmin.save();
      console.log('[SEED] Admin password updated: admin@gmail.com / 123456');
    }

    let existingCustomer = await User.findOne({ email: 'customer@gmail.com' });
    let defaultCustomer;
    if (!existingCustomer) {
      const oldCustomer = await User.findOne({ email: 'customer@antigravity.com' });
      if (oldCustomer) {
        oldCustomer.email = 'customer@gmail.com';
        oldCustomer.password = '123456';
        defaultCustomer = await oldCustomer.save();
        console.log('[SEED] Customer updated: customer@gmail.com / 123456');
      } else {
        defaultCustomer = await User.create({
          name: 'Vignesh Kumar',
          email: 'customer@gmail.com',
          password: '123456',
          phone: '+91 9123456789',
          role: 'customer',
          address: 'Suite 402, Skyline Towers, Mumbai',
          identityType: 'Licence',
          identityNumber: 'MH-02-2023-112233',
        });
        console.log('[SEED] Demo Customer created: customer@gmail.com / 123456');
      }
    } else {
      existingCustomer.password = '123456';
      defaultCustomer = await existingCustomer.save();
      console.log('[SEED] Customer password updated: customer@gmail.com / 123456');
    }

    const sampleVehicles = [
      // 1. CARS
      {
        name: 'Mercedes-Benz S-Class',
        brand: 'Mercedes',
        category: 'Cars',
        subcategory: 'Luxury Car',
        pricePerDay: 4250,
        fuelType: 'Petrol',
        transmission: 'Automatic',
        mileage: '12 kmpl',
        seats: 5,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRS3IlBVFTtPQo83Ic6EJAQvM1OqlqnIKhs4kfrGuqUnw&s=10',
        description: 'The pinnacle of luxury engineering with executive rear seating, ambient lighting, and active air suspension.',
        rating: 4.9,
        trips: 34,
      },
      {
        name: 'BMW 7 Series M Sport',
        brand: 'BMW',
        category: 'Cars',
        subcategory: 'Luxury Car',
        pricePerDay: 3750,
        fuelType: 'Hybrid',
        transmission: 'Automatic',
        mileage: '14 kmpl',
        seats: 5,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80',
        description: 'Ultra-luxurious flagship sedan featuring panoramic sky lounge and Bowers & Wilkins diamond sound system.',
        rating: 4.9,
        trips: 28,
      },
      {
        name: 'Toyota Innova Crysta',
        brand: 'Toyota',
        category: 'Cars',
        subcategory: 'MUV / MPV',
        pricePerDay: 1450,
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '15 kmpl',
        seats: 7,
        isAvailable: true,
        image: 'https://static-cdn.cars24.com/prod/new-car-cms/Toyota_Innova_Crysta_exterior_9_6c3f5e4a72.png?w=640&dpr=3&optimize=low&format=auto&quality=50',
        description: 'Premium 7-seater MPV with spacious plush interior, rear captain seats, and legendary reliability.',
        rating: 4.9,
        trips: 58,
      },
      {
        name: 'Honda City ZX',
        brand: 'Honda',
        category: 'Cars',
        subcategory: 'Sedan',
        pricePerDay: 900,
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '18 kmpl',
        seats: 5,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQzbX6iGwMc3gcDg3w8pu4oxidvaNsvSml7JMFc8XGjWQ&s=10',
        description: 'Popular mid-size sedan with spacious interior, Honda Sensing ADAS, and sunroof.',
        rating: 4.7,
        trips: 64,
      },
      {
        name: 'Mahindra Thar 4x4',
        brand: 'Mahindra',
        category: 'Cars',
        subcategory: 'Off-Road SUV',
        pricePerDay: 1500,
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '13 kmpl',
        seats: 4,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT75oeeoK_7ALorGLrquFKUIu1Z5OfZFhypMyAWAR-dow&s=10',
        description: 'Iconic 4x4 off-road SUV built to conquer rugged terrains with low-range transfer case and convertible soft-top.',
        rating: 4.9,
        trips: 62,
      },
      {
        name: 'Hyundai Venue',
        brand: 'Hyundai',
        category: 'Cars',
        subcategory: 'Compact SUV',
        pricePerDay: 950,
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '18 kmpl',
        seats: 5,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKR6SbOTaHIdB9CBuIWoNSpSbAoynywZxTlUp6xxyFyQ&s=10',
        description: 'Feature-packed compact SUV with Bluelink connected car tech, sunroof, and agile urban driving capabilities.',
        rating: 4.8,
        trips: 75,
      },
      {
        name: 'Tesla Model 3 Long Range',
        brand: 'Tesla',
        category: 'Cars',
        subcategory: 'Electric Car',
        pricePerDay: 2400,
        fuelType: 'Electric',
        transmission: 'Automatic',
        mileage: '550 km/charge',
        seats: 5,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=80',
        description: 'Zero emission all-electric sedan featuring autopilot mode, glass roof, and lightning fast acceleration.',
        rating: 5.0,
        trips: 39,
      },

      // 2. BIKES
      {
        name: 'Kawasaki Ninja ZX-6R',
        brand: 'Kawasaki',
        category: 'Bikes',
        subcategory: 'Sports Bike',
        pricePerDay: 750,
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '16 kmpl',
        seats: 2,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
        description: 'High-revving 636cc inline-four supersport machine crafted for thrill-seekers.',
        rating: 4.9,
        trips: 41,
      },
      {
        name: 'Royal Enfield Hunter 350',
        brand: 'Royal Enfield',
        category: 'Bikes',
        subcategory: 'Cruiser',
        pricePerDay: 350,
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '36 kmpl',
        seats: 2,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRG0Roep5qo4fy7OoItbwImfgb-Sha9_NB1Y5fzbFJn_A&s=10',
        description: 'Agile, retro-styled roadster perfect for city commutes and weekend getaway rides.',
        rating: 4.8,
        trips: 92,
      },
      {
        name: 'Audi A6',
        brand: 'Audi',
        category: 'Cars',
        subcategory: 'Luxury Sedan',
        pricePerDay: 2800,
        fuelType: 'Petrol',
        transmission: 'Automatic',
        mileage: '14 kmpl',
        seats: 5,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiNEA17SAWpLNG0yEu9I3giHx4cVrX8Zdc_cKKRn-ASA&s=10',
        description: 'Sophisticated progressive luxury sedan with Matrix LED headlights and MMI touch response.',
        rating: 4.9,
        trips: 46,
      },
      {
        name: 'Ather 450X Gen 3',
        brand: 'Ather Energy',
        category: 'Bikes',
        subcategory: 'Electric Bike',
        pricePerDay: 250,
        fuelType: 'Electric',
        transmission: 'Automatic',
        mileage: '105 km/charge',
        seats: 2,
        isAvailable: true,
        image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=800&q=80',
        description: 'Smart electric scooter with touchscreen navigation, warp mode, and quick charging.',
        rating: 4.7,
        trips: 110,
      },
      {
        name: 'Yamaha FZ-S',
        brand: 'Yamaha',
        category: 'Bikes',
        subcategory: 'Street Bike',
        pricePerDay: 400,
        fuelType: 'Petrol',
        transmission: 'Manual',
        mileage: '45 kmpl',
        seats: 2,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoVvMVvLuaCnj50JR61F9AVQF2SqQl7DVwfqdGsqMfQw&s=10',
        description: 'Popular street commuter motorcycle with muscular fuel tank, traction control, and crisp handling.',
        rating: 4.8,
        trips: 84,
      },

      // 3. BUS
      {
        name: 'Volvo Passenger Bus',
        brand: 'Volvo',
        category: 'Bus',
        subcategory: 'Passenger Bus',
        pricePerDay: 1800,
        fuelType: 'Diesel',
        transmission: 'Automatic',
        mileage: '8 kmpl',
        seats: 45,
        isAvailable: true,
        image: 'https://w0.peakpx.com/wallpaper/846/772/HD-wallpaper-volvo-9900-2019-new-bus-passenger-bus-highway-new-9900-volvo.jpg',
        description: 'Luxury 45-seater Volvo 9900 multi-axle passenger bus equipped with pushback seats, AC, and panoramic windows for long tours.',
        rating: 4.9,
        trips: 38,
      },
      {
        name: 'Mahindra Bolero Pik-Up',
        brand: 'Mahindra',
        category: 'Trucks',
        subcategory: 'Pickup Truck',
        pricePerDay: 1750,
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '14 kmpl',
        seats: 2,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRILPgw7CwOTqcxtj7KmXKsv4HHsFASY3AUjiHuGYR-gw&s=10',
        description: 'Reliable 1.7T heavy payload pickup truck engineered for commercial cargo logistics.',
        rating: 4.8,
        trips: 45,
      },

      // 4. TRUCKS
      {
        name: 'Tata Ace Gold Diesel',
        brand: 'Tata Motors',
        category: 'Trucks',
        subcategory: 'Mini Truck',
        pricePerDay: 2250,
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '22 kmpl',
        seats: 2,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcToFQ1EC51KqIU7qAaMdzDhpEGVv0fZFGpawKBD6Imqvw&s=10',
        description: 'India’s favorite compact mini truck for effortless cargo transport in narrow streets.',
        rating: 4.7,
        trips: 71,
      },
      {
        name: 'Eicher Pro 2059 Container',
        brand: 'Eicher',
        category: 'Trucks',
        subcategory: 'Container Truck',
        pricePerDay: 3000,
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '10 kmpl',
        seats: 3,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyN796bu06UUG0J1zRSALLgQ2MMuVAviAZJPC9oKy7Mw&s=10',
        description: 'Closed container 14ft logistics truck offering weatherproof cargo safety across highways.',
        rating: 4.8,
        trips: 26,
      },
      {
        name: 'BharatBenz 2823R Heavy Hauler',
        brand: 'BharatBenz',
        category: 'Trucks',
        subcategory: 'Heavy Truck',
        pricePerDay: 4250,
        fuelType: 'Diesel',
        transmission: 'Manual',
        mileage: '5 kmpl',
        seats: 2,
        isAvailable: true,
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSH4LU2kUCVIOo60qILbcutIPPBBducGrAXJdToPIEMxg&s=10',
        description: 'Heavy-duty 10-wheeler commercial truck designed for large industrial cargo operations.',
        rating: 4.9,
        trips: 18,
      },
    ];

    const vehicleCount = await Vehicle.countDocuments();
    if (vehicleCount === 0) {
      const insertedVehicles = await Vehicle.insertMany(sampleVehicles);
      console.log(`[SEED] Inserted ${insertedVehicles.length} sample vehicles across Cars, Bikes, Bus, and Trucks!`);

      // Seed a sample booking so admin dashboard shows immediate metrics
      if (defaultCustomer && insertedVehicles.length > 0) {
        const car = insertedVehicles[0];
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const sampleBooking = await Booking.create({
          bookingId: `AG-${dateStr}-1001`,
          user: defaultCustomer._id,
          vehicle: car._id,
          customerName: defaultCustomer.name,
          customerPhone: defaultCustomer.phone,
          customerEmail: defaultCustomer.email,
          customerAddress: defaultCustomer.address,
          identityType: 'Driving Licence',
          identityNumber: 'MH-02-2023-112233',
          pickupDate: new Date(),
          returnDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          rentalDays: 3,
          pricePerDay: car.pricePerDay,
          baseAmount: car.pricePerDay * 3,
          gstAmount: Math.round(car.pricePerDay * 3 * 0.18),
          securityDeposit: 3000,
          grandTotal: car.pricePerDay * 3 + Math.round(car.pricePerDay * 3 * 0.18) + 3000,
          specialRequest: 'Deliver to Airport Terminal 2',
          status: 'approved',
          paymentStatus: 'paid',
        });

        await Payment.create({
          transactionId: `TXN-${Date.now()}-888`,
          booking: sampleBooking._id,
          user: defaultCustomer._id,
          amount: sampleBooking.grandTotal,
          paymentMethod: 'UPI',
          status: 'SUCCESS',
        });
        console.log('[SEED] Sample booking & payment initialized');
      }
    } else {
      // Migrate Force Traveler Executive to Volvo Passenger Bus if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /Force/i } },
        {
          $set: {
            name: 'Volvo Passenger Bus',
            brand: 'Volvo',
            category: 'Bus',
            subcategory: 'Passenger Bus',
            pricePerDay: 1800,
            transmission: 'Automatic',
            seats: 45,
            image: 'https://w0.peakpx.com/wallpaper/846/772/HD-wallpaper-volvo-9900-2019-new-bus-passenger-bus-highway-new-9900-volvo.jpg',
            description: 'Luxury 45-seater Volvo 9900 multi-axle passenger bus equipped with pushback seats, AC, and panoramic windows for long tours.'
          }
        }
      );

      // Migrate any vehicles with category 'Tempo' to 'Bus'
      await Vehicle.updateMany(
        { category: 'Tempo' },
        { $set: { category: 'Bus' } }
      );

      // Migrate Mahindra Bolero Maxi Truck Plus to Mahindra Bolero Pik-Up if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /Bolero/i } },
        {
          $set: {
            name: 'Mahindra Bolero Pik-Up',
            brand: 'Mahindra',
            category: 'Trucks',
            subcategory: 'Pickup Truck',
            image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRILPgw7CwOTqcxtj7KmXKsv4HHsFASY3AUjiHuGYR-gw&s=10',
            description: 'Reliable 1.7T heavy payload pickup truck engineered for commercial cargo logistics.'
          }
        }
      );

      // Migrate BMW R1250 GS Adventure to Audi A6 if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /BMW R1250|BMW GS/i } },
        {
          $set: {
            name: 'Audi A6',
            brand: 'Audi',
            category: 'Cars',
            subcategory: 'Luxury Sedan',
            pricePerDay: 2800,
            transmission: 'Automatic',
            seats: 5,
            image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiNEA17SAWpLNG0yEu9I3giHx4cVrX8Zdc_cKKRn-ASA&s=10',
            description: 'Sophisticated progressive luxury sedan with Matrix LED headlights and MMI touch response.'
          }
        }
      );

      // Migrate Toyota Camry Hybrid to Toyota Innova Crysta if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /Camry/i } },
        {
          $set: {
            name: 'Toyota Innova Crysta',
            brand: 'Toyota',
            category: 'Cars',
            subcategory: 'MUV / MPV',
            pricePerDay: 1450,
            seats: 7,
            image: 'https://static-cdn.cars24.com/prod/new-car-cms/Toyota_Innova_Crysta_exterior_9_6c3f5e4a72.png?w=640&dpr=3&optimize=low&format=auto&quality=50',
            description: 'Premium 7-seater MPV with spacious plush interior, rear captain seats, and legendary reliability.'
          }
        }
      );

      // Migrate Mahindra XUV700 to Mahindra Thar 4x4 if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /XUV700|XUV/i } },
        {
          $set: {
            name: 'Mahindra Thar 4x4',
            brand: 'Mahindra',
            category: 'Cars',
            subcategory: 'Off-Road SUV',
            pricePerDay: 1500,
            transmission: 'Manual',
            seats: 4,
            image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT75oeeoK_7ALorGLrquFKUIu1Z5OfZFhypMyAWAR-dow&s=10',
            description: 'Iconic 4x4 off-road SUV built to conquer rugged terrains with low-range transfer case and convertible soft-top.'
          }
        }
      );

      // Migrate Hyundai i20 to Hyundai Venue if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /i20|Hyundai i20/i } },
        {
          $set: {
            name: 'Hyundai Venue',
            brand: 'Hyundai',
            category: 'Cars',
            subcategory: 'Compact SUV',
            pricePerDay: 950,
            image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKR6SbOTaHIdB9CBuIWoNSpSbAoynywZxTlUp6xxyFyQ&s=10',
            description: 'Feature-packed compact SUV with Bluelink connected car tech, sunroof, and agile urban driving capabilities.'
          }
        }
      );
      // Migrate Vespa Elegante 150 to Yamaha FZ-S if present in DB
      await Vehicle.updateMany(
        { name: { $regex: /Vespa/i } },
        {
          $set: {
            name: 'Yamaha FZ-S',
            brand: 'Yamaha',
            category: 'Bikes',
            subcategory: 'Street Bike',
            pricePerDay: 400,
            transmission: 'Manual',
            image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoVvMVvLuaCnj50JR61F9AVQF2SqQl7DVwfqdGsqMfQw&s=10',
            description: 'Popular street commuter motorcycle with muscular fuel tank, traction control, and crisp handling.'
          }
        }
      );

      // Update existing vehicles to latest image and prices
      for (const sample of sampleVehicles) {
        await Vehicle.updateMany(
          { name: sample.name },
          { $set: { pricePerDay: sample.pricePerDay, image: sample.image } }
        );
      }
      console.log('[SEED] Existing vehicles updated with latest image URLs and rental rates');
    }
  } catch (error) {
    console.error('[SEED] Error seeding default database:', error.message);
  }
};

module.exports = seedData;
