const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { loadDB, saveDB } = require('./db');
const { getAllStates, getCitiesByState, getAllCities } = require('./indiaData');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'ultratrein-hackathon-2024-secret-key';

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_SYYzKxP4Rm5MSj',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'p3njTexoQPVeDDmFz1n35OKX'
});

app.use(cors());
app.use(express.json());

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ========== LOCATION ROUTES ==========

// Get all states
app.get('/api/location/states', (req, res) => {
  const states = getAllStates();
  res.json({ success: true, states, count: states.length });
});

// Get cities by state
app.get('/api/location/cities/:state', (req, res) => {
  const cities = getCitiesByState(req.params.state);
  res.json({ success: true, cities, count: cities.length });
});

// Get all cities
app.get('/api/location/cities', (req, res) => {
  const cities = getAllCities();
  res.json({ success: true, cities, count: cities.length });
});

// ========== AUTH ROUTES ==========

// Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body;
  const db = loadDB();
  
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists with this email' });
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = {
    id: uuidv4(),
    name,
    email,
    password: hashedPassword,
    phone,
    createdAt: new Date().toISOString()
  };
  
  db.users.push(user);
  saveDB(db);
  
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ 
    success: true,
    token, 
    user: { id: user.id, name, email, phone } 
  });
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = loadDB();
  
  const user = db.users.find(u => u.email === email);
  if (!user) return res.status(400).json({ message: 'User not found' });
  
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid password' });
  
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ 
    success: true,
    token, 
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone } 
  });
});

// Get Profile
app.get('/api/auth/profile', authMiddleware, (req, res) => {
  const db = loadDB();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  
  res.json({ 
    success: true,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone } 
  });
});

// ========== TRAIN ROUTES ==========

// Search trains with advanced filters
app.get('/api/train/search', (req, res) => {
  const { from, to, date, trainType, sortBy, travelClass } = req.query;
  const db = loadDB();
  
  let trains = db.trains;
  
  // Filter by source
  if (from) {
    const searchTerm = from.toLowerCase().trim();
    trains = trains.filter(t => 
      t.from.city.toLowerCase().includes(searchTerm) ||
      t.from.stationCode.toLowerCase().includes(searchTerm)
    );
  }
  
  // Filter by destination
  if (to) {
    const searchTerm = to.toLowerCase().trim();
    trains = trains.filter(t => 
      t.to.city.toLowerCase().includes(searchTerm) ||
      t.to.stationCode.toLowerCase().includes(searchTerm)
    );
  }
  
  // Filter by train type
  if (trainType) {
    const types = trainType.split(',');
    trains = trains.filter(t => types.some(type => t.type.toLowerCase().includes(type.toLowerCase())));
  }
  
  // Filter by available class
  if (travelClass) {
    trains = trains.filter(t => t.classes[travelClass]);
  }
  
  // Sort options
  if (sortBy === 'departure') {
    trains.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  } else if (sortBy === 'arrival') {
    trains.sort((a, b) => a.arrivalTime.localeCompare(b.arrivalTime));
  } else if (sortBy === 'duration') {
    trains.sort((a, b) => a.durationMins - b.durationMins);
  } else if (sortBy === 'price') {
    trains.sort((a, b) => {
      const minPriceA = Math.min(...Object.values(a.classes).map(c => c.price));
      const minPriceB = Math.min(...Object.values(b.classes).map(c => c.price));
      return minPriceA - minPriceB;
    });
  }
  
  res.json({ success: true, trains, count: trains.length });
});

// Get train by ID
app.get('/api/train/:id', (req, res) => {
  const db = loadDB();
  const train = db.trains.find(t => t.id === req.params.id);
  if (!train) return res.status(404).json({ message: 'Train not found' });
  
  res.json({ success: true, train });
});

// Check PNR status
app.get('/api/train/pnr/:pnr', (req, res) => {
  const db = loadDB();
  const booking = db.trainBookings.find(b => b.pnr === req.params.pnr);
  
  if (!booking) {
    return res.status(404).json({ message: 'PNR not found' });
  }
  
  res.json({ success: true, booking });
});

// Search trains using IRCTC API (Real-time data)
app.get('/api/train/search-realtime', async (req, res) => {
  try {
    const { from, to } = req.query;

    const headers = {
      "x-rapidapi-key": process.env.RAPID_API_KEY || 'your-rapidapi-key-here',
      "x-rapidapi-host": "irctc1.p.rapidapi.com"
    };

    // Convert FROM city → code
    const fromRes = await fetch(
      `https://irctc1.p.rapidapi.com/api/v1/searchStation?query=${from}`,
      { headers }
    );
    const fromData = await fromRes.json();
    
    if (!fromData.data || fromData.data.length === 0) {
      return res.status(404).json({ error: "From station not found" });
    }
    const fromCode = fromData.data[0].station_code;

    // Convert TO city → code
    const toRes = await fetch(
      `https://irctc1.p.rapidapi.com/api/v1/searchStation?query=${to}`,
      { headers }
    );
    const toData = await toRes.json();
    
    if (!toData.data || toData.data.length === 0) {
      return res.status(404).json({ error: "To station not found" });
    }
    const toCode = toData.data[0].station_code;

    // Get trains between stations
    const trainRes = await fetch(
      `https://irctc1.p.rapidapi.com/api/v3/trainBetweenStations?fromStationCode=${fromCode}&toStationCode=${toCode}`,
      { headers }
    );

    const trains = await trainRes.json();

    res.json({ success: true, data: trains });

  } catch (err) {
    console.error('IRCTC API Error:', err);
    res.status(500).json({ error: "Error fetching trains from IRCTC", details: err.message });
  }
});

// Get train schedule from IRCTC
app.get('/api/train/schedule/:trainNumber', async (req, res) => {
  try {
    const { trainNumber } = req.params;

    const headers = {
      "x-rapidapi-key": process.env.RAPID_API_KEY || 'your-rapidapi-key-here',
      "x-rapidapi-host": "irctc1.p.rapidapi.com"
    };

    const res = await fetch(
      `https://irctc1.p.rapidapi.com/api/v3/trainSchedule/${trainNumber}`,
      { headers }
    );

    const schedule = await res.json();
    res.json({ success: true, data: schedule });

  } catch (err) {
    console.error('IRCTC Schedule Error:', err);
    res.status(500).json({ error: "Error fetching train schedule" });
  }
});

// Get PNR status from IRCTC
app.get('/api/train/pnr-status/:pnr', async (req, res) => {
  try {
    const { pnr } = req.params;

    const headers = {
      "x-rapidapi-key": process.env.RAPID_API_KEY || 'your-rapidapi-key-here',
      "x-rapidapi-host": "irctc1.p.rapidapi.com"
    };

    const res = await fetch(
      `https://irctc1.p.rapidapi.com/api/v3/checkPNRStatus/${pnr}`,
      { headers }
    );

    const pnrData = await res.json();
    res.json({ success: true, data: pnrData });

  } catch (err) {
    console.error('IRCTC PNR Error:', err);
    res.status(500).json({ error: "Error checking PNR status" });
  }
});

// Book train
app.post('/api/train/book', authMiddleware, (req, res) => {
  const { trainId, travelClass, passengers, travelDate, contactEmail, contactPhone } = req.body;
  const db = loadDB();
  
  const train = db.trains.find(t => t.id === trainId);
  if (!train) return res.status(404).json({ message: 'Train not found' });
  
  const selectedClass = train.classes[travelClass];
  if (!selectedClass) return res.status(400).json({ message: 'Invalid travel class' });
  
  if (selectedClass.available < passengers.length) {
    return res.status(400).json({ message: 'Not enough seats available' });
  }
  
  // Update availability
  selectedClass.available -= passengers.length;
  
  // Generate PNR
  const pnr = `${Math.floor(1000000000 + Math.random() * 9000000000)}`;
  
  // Calculate total
  const baseFare = selectedClass.price * passengers.length;
  const reservationCharge = 40 * passengers.length;
  const superfastCharge = train.type === 'Superfast' || train.type === 'Rajdhani' ? 45 * passengers.length : 0;
  const cateringCharge = train.hasPantry ? 50 * passengers.length : 0;
  const taxes = Math.round(baseFare * 0.02);
  const totalAmount = baseFare + reservationCharge + superfastCharge + cateringCharge + taxes;
  
  const booking = {
    id: uuidv4(),
    userId: req.user.id,
    trainId,
    pnr,
    bookingId: 'TRN' + Date.now().toString().slice(-8),
    trainNumber: train.trainNumber,
    trainName: train.trainName,
    from: train.from,
    to: train.to,
    travelDate,
    travelClass,
    className: selectedClass.className,
    passengers: passengers.map((p, idx) => ({
      ...p,
      seatNumber: `${travelClass}/${Math.floor(1 + Math.random() * selectedClass.total)}`,
      status: selectedClass.available > 10 ? 'CONFIRMED' : (selectedClass.available > 5 ? 'RAC' : 'WAITLIST')
    })),
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    duration: train.duration,
    contactEmail,
    contactPhone,
    pricing: {
      baseFare,
      reservationCharge,
      superfastCharge,
      cateringCharge,
      taxes,
      totalAmount
    },
    totalAmount,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  
  db.trainBookings.push(booking);
  saveDB(db);
  
  res.json({ success: true, booking, message: 'Train booked successfully! PNR: ' + pnr });
});

// Get my train bookings
app.get('/api/train/bookings/my', authMiddleware, (req, res) => {
  const db = loadDB();
  const bookings = db.trainBookings
    .filter(b => b.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, bookings });
});

// Cancel train booking
app.post('/api/train/bookings/:bookingId/cancel', authMiddleware, (req, res) => {
  const db = loadDB();
  const booking = db.trainBookings.find(b => b.bookingId === req.params.bookingId);
  
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  
  if (booking.userId !== req.user.id) {
    return res.status(403).json({ message: 'Unauthorized' });
  }
  
  // Calculate refund (simplified)
  const travelDate = new Date(booking.travelDate);
  const now = new Date();
  const daysUntilTravel = Math.ceil((travelDate - now) / (1000 * 60 * 60 * 24));
  
  let refundPercentage;
  if (daysUntilTravel > 7) {
    refundPercentage = 0.95; // 95% refund
  } else if (daysUntilTravel > 3) {
    refundPercentage = 0.75; // 75% refund
  } else if (daysUntilTravel > 1) {
    refundPercentage = 0.50; // 50% refund
  } else {
    refundPercentage = 0; // No refund
  }
  
  const refundAmount = Math.round(booking.totalAmount * refundPercentage);
  const cancellationCharge = booking.totalAmount - refundAmount;
  
  booking.status = 'cancelled';
  booking.refundAmount = refundAmount;
  booking.cancellationCharge = cancellationCharge;
  booking.cancelledAt = new Date().toISOString();
  
  saveDB(db);
  
  res.json({ 
    success: true, 
    message: 'Booking cancelled successfully',
    refundAmount,
    cancellationCharge
  });
});

// Get my train bookings
app.get('/api/train/my-bookings', authMiddleware, (req, res) => {
  const db = loadDB();
  const userBookings = db.trainBookings.filter(b => b.userId === req.user.id);
  res.json({ success: true, bookings: userBookings });
});

// ========== BUS ROUTES ==========

// Search buses with advanced filters
app.get('/api/bus/search', (req, res) => {
  const { from, to, date, busType, operator, sortBy, priceRange, departureTime } = req.query;
  const db = loadDB();
  
  let buses = db.buses;
  
  // Filter by source (exact match or partial)
  if (from) {
    const searchTerm = from.toLowerCase().trim();
    buses = buses.filter(b => 
      b.from.city.toLowerCase().includes(searchTerm) ||
      b.from.city.toLowerCase() === searchTerm
    );
  }
  
  // Filter by destination (exact match or partial)
  if (to) {
    const searchTerm = to.toLowerCase().trim();
    buses = buses.filter(b => 
      b.to.city.toLowerCase().includes(searchTerm) ||
      b.to.city.toLowerCase() === searchTerm
    );
  }
  
  // Filter by bus type
  if (busType) {
    const types = busType.split(',');
    buses = buses.filter(b => types.some(type => b.busType.toLowerCase().includes(type.toLowerCase())));
  }
  
  // Filter by operator
  if (operator) {
    buses = buses.filter(b => b.operator.toLowerCase().includes(operator.toLowerCase()));
  }
  
  // Filter by price range
  if (priceRange) {
    const [min, max] = priceRange.split('-').map(Number);
    buses = buses.filter(b => b.price >= min && b.price <= max);
  }
  
  // Filter by departure time
  if (departureTime) {
    buses = buses.filter(b => {
      const hour = parseInt(b.departureTime.split(':')[0]);
      if (departureTime === 'morning') return hour >= 5 && hour < 12;
      if (departureTime === 'afternoon') return hour >= 12 && hour < 17;
      if (departureTime === 'evening') return hour >= 17 && hour < 21;
      if (departureTime === 'night') return hour >= 21 || hour < 5;
      return true;
    });
  }
  
  // Sort options
  if (sortBy === 'price_low') {
    buses.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price_high') {
    buses.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    buses.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
  } else if (sortBy === 'duration') {
    buses.sort((a, b) => {
      const getDuration = (dur) => {
        const match = dur.match(/(\d+)h\s*(\d+)m/);
        return match ? parseInt(match[1]) * 60 + parseInt(match[2]) : 0;
      };
      return getDuration(a.duration) - getDuration(b.duration);
    });
  } else if (sortBy === 'departure') {
    buses.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  }
  
  // Generate seat layout for each bus
  buses = buses.map(bus => {
    const seatLayout = generateSeatLayout(bus.busType);
    const availableSeats = seatLayout.flat().filter(s => !s.booked).length;
    return { ...bus, seatLayout, availableSeats };
  });
  
  res.json({ success: true, buses, count: buses.length });
});

// Helper function to generate seat layout
function generateSeatLayout(busType) {
  const isSleeper = busType.includes('Sleeper');
  const totalSeats = isSleeper ? 36 : 40;
  const seats = [];
  
  for (let i = 1; i <= totalSeats; i++) {
    seats.push({
      number: i,
      type: isSleeper ? (i <= 18 ? 'Lower' : 'Upper') : (i % 2 === 0 ? 'Window' : 'Aisle'),
      booked: Math.random() > 0.7,
      price: isSleeper ? (i <= 18 ? 0 : 100) : 0
    });
  }
  
  return [seats];
}

// Get bus by ID with detailed seat layout
app.get('/api/bus/:id', (req, res) => {
  const db = loadDB();
  const bus = db.buses.find(b => b.id === req.params.id);
  if (!bus) return res.status(404).json({ message: 'Bus not found' });
  
  const seatLayout = generateSeatLayout(bus.busType);
  const availableSeats = seatLayout.flat().filter(s => !s.booked).length;
  
  res.json({ success: true, bus: { ...bus, seatLayout, availableSeats } });
});

// Book bus
app.post('/api/bus/book', authMiddleware, (req, res) => {
  const { busId, seats, passengers, travelDate, contactEmail, contactPhone } = req.body;
  const db = loadDB();
  
  const bus = db.buses.find(b => b.id === busId);
  if (!bus) return res.status(404).json({ message: 'Bus not found' });
  
  // Mark seats as booked
  seats.forEach(seatNum => {
    const lower = bus.seatLayout.lower.find(s => s.number === seatNum);
    const upper = bus.seatLayout.upper.find(s => s.number === seatNum);
    if (lower) lower.booked = true;
    if (upper) upper.booked = true;
  });
  
  const totalAmount = seats.length * bus.price;
  
  const booking = {
    id: uuidv4(),
    userId: req.user.id,
    busId,
    bookingId: 'BUS' + Date.now().toString().slice(-8),
    seats,
    passengers,
    travelDate,
    contactEmail,
    contactPhone,
    totalAmount,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  
  db.busBookings.push(booking);
  saveDB(db);
  
  res.json({ success: true, booking, message: 'Bus booked successfully!' });
});

// Get my bus bookings
app.get('/api/bus/bookings/my', authMiddleware, (req, res) => {
  const db = loadDB();
  const bookings = db.busBookings
    .filter(b => b.userId === req.user.id)
    .map(b => ({
      ...b,
      bus: db.buses.find(bus => bus.id === b.busId)
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, bookings });
});

// ========== FOOD ROUTES ==========

// Get all restaurants with advanced filters
app.get('/api/food/restaurants', (req, res) => {
  const { city, cuisine, vegOnly, rating, priceRange, sortBy, offer } = req.query;
  const db = loadDB();
  
  let restaurants = db.restaurants;
  
  // Filter by city
  if (city) {
    restaurants = restaurants.filter(r => 
      r.location?.city?.toLowerCase().includes(city.toLowerCase()) ||
      r.city?.toLowerCase().includes(city.toLowerCase())
    );
  }
  
  // Filter by cuisine
  if (cuisine) {
    restaurants = restaurants.filter(r => 
      r.cuisine.some(c => c.toLowerCase().includes(cuisine.toLowerCase()))
    );
  }
  
  // Veg only filter
  if (vegOnly === 'true') {
    restaurants = restaurants.filter(r => r.isVegOnly);
  }
  
  // Rating filter
  if (rating) {
    restaurants = restaurants.filter(r => parseFloat(r.rating) >= parseFloat(rating));
  }
  
  // Price range filter
  if (priceRange) {
    const [min, max] = priceRange.split('-').map(Number);
    restaurants = restaurants.filter(r => r.priceForTwo >= min && r.priceForTwo <= max);
  }
  
  // Has offer filter
  if (offer === 'true') {
    restaurants = restaurants.filter(r => r.offer);
  }
  
  // Sort options
  if (sortBy === 'rating') {
    restaurants.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
  } else if (sortBy === 'deliveryTime') {
    restaurants.sort((a, b) => a.deliveryTimeMins - b.deliveryTimeMins);
  } else if (sortBy === 'costLowToHigh') {
    restaurants.sort((a, b) => a.priceForTwo - b.priceForTwo);
  } else if (sortBy === 'costHighToLow') {
    restaurants.sort((a, b) => b.priceForTwo - a.priceForTwo);
  }
  
  res.json({ success: true, restaurants, count: restaurants.length });
});

// Get restaurant by ID with reviews
app.get('/api/food/restaurants/:id', (req, res) => {
  const db = loadDB();
  const restaurant = db.restaurants.find(r => r.id === req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  
  // Get reviews for this restaurant
  const reviews = db.reviews?.filter(r => r.restaurantId === req.params.id) || [];
  
  res.json({ success: true, restaurant: { ...restaurant, reviews } });
});

// Add review for restaurant or item
app.post('/api/food/reviews', authMiddleware, (req, res) => {
  const { restaurantId, itemId, rating, comment, images } = req.body;
  const db = loadDB();
  
  if (!db.reviews) db.reviews = [];
  
  const review = {
    id: uuidv4(),
    userId: req.user.id,
    userName: req.user.name || 'User',
    restaurantId,
    itemId: itemId || null,
    rating,
    comment,
    images: images || [],
    createdAt: new Date().toISOString()
  };
  
  db.reviews.push(review);
  saveDB(db);
  
  res.json({ success: true, review, message: 'Review added successfully!' });
});

// Get reviews for restaurant
app.get('/api/food/restaurants/:id/reviews', (req, res) => {
  const db = loadDB();
  const reviews = db.reviews?.filter(r => r.restaurantId === req.params.id) || [];
  
  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';
  
  res.json({ 
    success: true, 
    reviews: reviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    avgRating,
    totalReviews: reviews.length 
  });
});

// Place food order
app.post('/api/food/orders', authMiddleware, (req, res) => {
  const { restaurantId, items, deliveryAddress, totalAmount, paymentMethod, couponCode } = req.body;
  const db = loadDB();
  
  const restaurant = db.restaurants.find(r => r.id === restaurantId);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  
  // Calculate pricing breakdown
  const itemTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = totalAmount > 500 ? 0 : 40;
  const platformFee = 15;
  const taxes = Math.round(itemTotal * 0.05);
  const discount = couponCode ? Math.floor(itemTotal * 0.1) : 0;
  
  const order = {
    id: uuidv4(),
    userId: req.user.id,
    restaurantId,
    restaurantName: restaurant.name,
    orderId: 'FOD' + Date.now().toString().slice(-8),
    items,
    deliveryAddress,
    itemTotal,
    deliveryFee,
    platformFee,
    taxes,
    discount,
    totalAmount: totalAmount || (itemTotal + deliveryFee + platformFee + taxes - discount),
    paymentMethod: paymentMethod || 'COD',
    couponCode: couponCode || null,
    status: 'placed',
    statusHistory: [{ status: 'placed', time: new Date().toISOString(), description: 'Order placed successfully' }],
    estimatedDeliveryTime: `${restaurant.deliveryTimeMins + 10}-${restaurant.deliveryTimeMins + 20} mins`,
    createdAt: new Date().toISOString()
  };
  
  db.foodOrders.push(order);
  saveDB(db);
  
  // Emit real-time update
  io.emit('orderUpdate', { orderId: order.orderId, status: 'placed' });
  
  // Simulate order status updates
  setTimeout(() => {
    order.status = 'confirmed';
    order.statusHistory.push({ status: 'confirmed', time: new Date().toISOString(), description: 'Restaurant confirmed your order' });
    saveDB(db);
    io.emit('orderUpdate', { orderId: order.orderId, status: 'confirmed' });
  }, 5000);
  
  setTimeout(() => {
    order.status = 'preparing';
    order.statusHistory.push({ status: 'preparing', time: new Date().toISOString(), description: 'Restaurant is preparing your food' });
    saveDB(db);
    io.emit('orderUpdate', { orderId: order.orderId, status: 'preparing' });
  }, 15000);
  
  setTimeout(() => {
    order.status = 'picked_up';
    order.statusHistory.push({ status: 'picked_up', time: new Date().toISOString(), description: 'Delivery partner picked up your order' });
    saveDB(db);
    io.emit('orderUpdate', { orderId: order.orderId, status: 'picked_up' });
  }, 30000);
  
  setTimeout(() => {
    order.status = 'delivered';
    order.statusHistory.push({ status: 'delivered', time: new Date().toISOString(), description: 'Order delivered successfully' });
    saveDB(db);
    io.emit('orderUpdate', { orderId: order.orderId, status: 'delivered' });
  }, 60000);
  
  res.json({ success: true, order, message: 'Order placed successfully!' });
});

// Get my food orders
app.get('/api/food/orders/my', authMiddleware, (req, res) => {
  const db = loadDB();
  const orders = db.foodOrders
    .filter(o => o.userId === req.user.id)
    .map(o => ({
      ...o,
      restaurant: db.restaurants.find(r => r.id === o.restaurantId)
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, orders });
});

// Update order status (for demo/simulation)
app.put('/api/food/orders/:orderId/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  const db = loadDB();
  
  const order = db.foodOrders.find(o => o.orderId === req.params.orderId);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  
  order.status = status;
  order.statusHistory.push({ status, time: new Date().toISOString() });
  saveDB(db);
  
  io.emit('orderUpdate', { orderId: order.orderId, status });
  
  res.json({ success: true, order });
});

// ========== HOTEL ROUTES ==========

// Search hotels with advanced filters
app.get('/api/hotel/search', (req, res) => {
  const { city, checkIn, checkOut, guests, stars, priceRange, sortBy, amenities } = req.query;
  const db = loadDB();
  
  let hotels = db.hotels;
  
  // Filter by city
  if (city) {
    hotels = hotels.filter(h => 
      h.city?.toLowerCase().includes(city.toLowerCase())
    );
  }
  
  // Filter by star rating
  if (stars) {
    const minStars = parseInt(stars);
    hotels = hotels.filter(h => h.stars >= minStars);
  }
  
  // Filter by price range
  if (priceRange) {
    const [min, max] = priceRange.split('-').map(Number);
    hotels = hotels.filter(h => h.pricePerNight >= min && h.pricePerNight <= max);
  }
  
  // Filter by amenities
  if (amenities) {
    const amenityList = amenities.split(',');
    hotels = hotels.filter(h => 
      amenityList.every(a => h.amenities.some(ha => ha.toLowerCase().includes(a.toLowerCase())))
    );
  }
  
  // Sort options
  if (sortBy === 'price_low') {
    hotels.sort((a, b) => a.pricePerNight - b.pricePerNight);
  } else if (sortBy === 'price_high') {
    hotels.sort((a, b) => b.pricePerNight - a.pricePerNight);
  } else if (sortBy === 'rating') {
    hotels.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
  } else if (sortBy === 'stars') {
    hotels.sort((a, b) => b.stars - a.stars);
  } else if (sortBy === 'reviews') {
    hotels.sort((a, b) => b.totalReviews - a.totalReviews);
  }
  
  res.json({ success: true, hotels, count: hotels.length });
});

// Get hotel by ID with reviews
app.get('/api/hotel/:id', (req, res) => {
  const db = loadDB();
  const hotel = db.hotels.find(h => h.id === req.params.id);
  if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
  
  // Get reviews for this hotel
  const reviews = db.hotelReviews?.filter(r => r.hotelId === req.params.id) || [];
  
  res.json({ success: true, hotel: { ...hotel, reviews } });
});

// Add review for hotel
app.post('/api/hotel/reviews', authMiddleware, (req, res) => {
  const { hotelId, rating, comment, images, categoryRatings } = req.body;
  const db = loadDB();
  
  if (!db.hotelReviews) db.hotelReviews = [];
  
  const review = {
    id: uuidv4(),
    userId: req.user.id,
    userName: req.user.name || 'User',
    hotelId,
    rating,
    comment,
    images: images || [],
    categoryRatings: categoryRatings || {
      cleanliness: 5,
      staff: 5,
      facilities: 5,
      valueForMoney: 5
    },
    createdAt: new Date().toISOString()
  };
  
  db.hotelReviews.push(review);
  saveDB(db);
  
  res.json({ success: true, review, message: 'Review added successfully!' });
});

// Book hotel
app.post('/api/hotel/book', authMiddleware, (req, res) => {
  const { hotelId, roomId, checkIn, checkOut, guests, guestList, contactEmail, contactPhone, totalAmount } = req.body;
  const db = loadDB();
  
  const hotel = db.hotels.find(h => h.id === hotelId);
  if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
  
  const room = hotel.rooms.find(r => r.id === roomId);
  if (!room) return res.status(404).json({ message: 'Room not found' });
  
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  
  const booking = {
    id: uuidv4(),
    userId: req.user.id,
    hotelId,
    roomId,
    bookingId: 'HTL' + Date.now().toString().slice(-8),
    roomType: room.type,
    checkIn,
    checkOut,
    nights,
    guests,
    guestList,
    contactEmail,
    contactPhone,
    totalAmount,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  
  db.hotelBookings.push(booking);
  saveDB(db);
  
  res.json({ success: true, booking, message: 'Hotel booked successfully!' });
});

// Get my hotel bookings
app.get('/api/hotel/bookings/my', authMiddleware, (req, res) => {
  const db = loadDB();
  const bookings = db.hotelBookings
    .filter(b => b.userId === req.user.id)
    .map(b => ({
      ...b,
      hotel: db.hotels.find(h => h.id === b.hotelId)
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, bookings });
});

// ========== PAYMENT ROUTES ==========

// Create Razorpay order
app.post('/api/payment/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR' } = req.body;
    
    const options = {
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
      receipt: `receipt_${uuidv4()}`
    };
    
    const order = await razorpay.orders.create(options);
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify payment
app.post('/api/payment/verify', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'p3njTexoQPVeDDmFz1n35OKX')
      .update(body.toString())
      .digest('hex');
    
    const isAuthentic = expectedSignature === razorpay_signature;
    
    if (isAuthentic) {
      res.json({ 
        success: true, 
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== ADMIN ROUTES ==========

// Get stats
app.get('/api/admin/stats', (req, res) => {
  const db = loadDB();
  
  const busRevenue = db.busBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const trainRevenue = db.trainBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const foodRevenue = db.foodOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const hotelRevenue = db.hotelBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  
  res.json({
    success: true,
    stats: {
      totalUsers: db.users.length,
      totalBusBookings: db.busBookings.length,
      totalTrainBookings: db.trainBookings.length,
      totalFoodOrders: db.foodOrders.length,
      totalHotelBookings: db.hotelBookings.length,
      totalRevenue: busRevenue + trainRevenue + foodRevenue + hotelRevenue,
      busRevenue,
      trainRevenue,
      foodRevenue,
      hotelRevenue
    }
  });
});

// Get all bookings (admin)
app.get('/api/admin/bookings', (req, res) => {
  const db = loadDB();
  
  const busBookings = db.busBookings.map(b => ({
    ...b,
    type: 'bus',
    item: db.buses.find(bus => bus.id === b.busId)
  }));
  
  const trainBookings = db.trainBookings.map(b => ({
    ...b,
    type: 'train',
    item: db.trains.find(train => train.id === b.trainId)
  }));
  
  const foodOrders = db.foodOrders.map(o => ({
    ...o,
    type: 'food',
    item: db.restaurants.find(r => r.id === o.restaurantId)
  }));
  
  const hotelBookings = db.hotelBookings.map(b => ({
    ...b,
    type: 'hotel',
    item: db.hotels.find(h => h.id === b.hotelId)
  }));
  
  const allBookings = [...busBookings, ...trainBookings, ...foodOrders, ...hotelBookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  res.json({ success: true, bookings: allBookings });
});

// ========== SOCKET.IO ==========

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('joinOrder', (orderId) => {
    socket.join(orderId);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'OK', message: 'UltraTrein API is running!', timestamp: new Date().toISOString() });
});

server.listen(PORT, () => {
  console.log(`UltraTrein Server running on http://localhost:${PORT}`);
  console.log(`WebSocket server ready for real-time updates`);
});
