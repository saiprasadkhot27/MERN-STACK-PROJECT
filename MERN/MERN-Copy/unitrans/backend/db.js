const fs = require('fs');
const path = require('path');
const { getAllCities, getAllStates, getCitiesByState, cityCoordinates } = require('./indiaData');

const DB_PATH = path.join(__dirname, '..', 'database', 'data.json');

// Bus operators by region
const busOperators = {
  north: ['RSRTC', 'HRTC', 'PRTC', 'UPSRTC', 'CTU', 'PEPSU', 'Haryana Roadways'],
  south: ['KSRTC', 'APSRTC', 'TNSTC', 'Kerala RTC', 'BMTC', 'SETC', 'NWKRTC'],
  east: ['SBSTC', 'CSTC', 'NBSTC', 'OSRTC', 'JSRTC'],
  west: ['MSRTC', 'GSRTC', 'RSRTC', 'Kadamba'],
  central: ['MPSRTC', 'CGRTC'],
  northeast: ['ASTC', 'MST', 'NSTC'],
  private: ['VRL Travels', 'SRS Travels', 'Orange Travels', 'KPN Travels', 'Parveen Travels', 
    'National Travels', 'Kallada Travels', 'Neeta Travels', 'Paulo Travels', 'Sharma Travels',
    'Jabbar Travels', 'YBM Travels', 'Hebron Travels', 'Royal Travels', 'Greenline Travels',
    'Dhanunjaya Travels', 'Raj National Express', 'Hans Travels', 'Amar Travels', 'Choudhary Travels']
};

// Helper function to calculate arrival time
function calculateArrivalTime(depHour, depMin, durationMins) {
  const totalMins = depHour * 60 + depMin + durationMins;
  const arrHour = Math.floor(totalMins / 60) % 24;
  const arrMin = totalMins % 60;
  return `${arrHour.toString().padStart(2, '0')}:${arrMin.toString().padStart(2, '0')}`;
}

// Hotel chains
const hotelChains = {
  luxury: ['Taj', 'Oberoi', 'ITC', 'Leela', 'JW Marriott', 'Hyatt Regency', 'Radisson Blu', 'Novotel'],
  business: ['Lemon Tree', 'Fortune', 'Lemon Tree Premier', 'Country Inn', 'Lemon Tree Red Fox'],
  budget: ['OYO', 'FabHotel', 'Treebo', 'Ginger', 'Lodge', 'Hotel', 'Guest House', 'Inn'],
  mid: ['Ibis', 'Holiday Inn', 'Lemon Tree', 'The Fern', 'Lemon Tree Amarante']
};

// Restaurant chains
const restaurantChains = {
  biryani: ['Paradise', 'Biryani Blues', 'Behrouz Biryani', 'Biryani By Kilo', 'Shah Ghouse', 'Bawarchi'],
  pizza: ['Domino\'s', 'Pizza Hut', 'Oven Story', 'La Pino\'z', 'Chicago Pizza'],
  burger: ['McDonald\'s', 'Burger King', 'KFC', 'Wendy\'s', 'Subway'],
  indian: ['Haldiram\'s', 'Sagar Ratna', 'Pind Balluchi', 'Bikanervala', 'Rajdhani', 'Saravana Bhavan'],
  south: ['Saravana Bhavan', 'Anjappar', 'Sangeetha', 'Adyar Ananda Bhavan', 'Dakshin', 'Malabar'],
  chinese: ['Mainland China', 'Beijing Bites', 'Momos', 'Wok Express', 'Chowman'],
  cafe: ['CCD', 'Starbucks', 'Barista', 'Costa Coffee', 'The Coffee Bean'],
  local: ['Local Dhaba', 'Street Food Corner', 'Food Plaza', 'Taste of India', 'Desi Kitchen']
};

// Generate comprehensive RedBus-like bus data
const generateBuses = () => {
  const cities = getAllCities();
  const buses = [];
  let busId = 1;

  // Popular RedBus routes in India (realistic routes)
  const popularRoutes = [
    // Maharashtra routes
    { from: 'Mumbai', to: 'Pune', distance: 150, duration: '3h 30m' },
    { from: 'Mumbai', to: 'Nashik', distance: 170, duration: '4h' },
    { from: 'Mumbai', to: 'Kolhapur', distance: 370, duration: '7h' },
    { from: 'Mumbai', to: 'Nagpur', distance: 800, duration: '14h' },
    { from: 'Mumbai', to: 'Aurangabad', distance: 335, duration: '6h 30m' },
    { from: 'Mumbai', to: 'Solapur', distance: 410, duration: '7h 30m' },
    { from: 'Pune', to: 'Mumbai', distance: 150, duration: '3h 30m' },
    { from: 'Pune', to: 'Kolhapur', distance: 230, duration: '4h 30m' },
    { from: 'Pune', to: 'Nagpur', distance: 710, duration: '12h' },
    { from: 'Pune', to: 'Solapur', distance: 260, duration: '5h' },
    { from: 'Pune', to: 'Nashik', distance: 210, duration: '4h 30m' },
    { from: 'Kolhapur', to: 'Pune', distance: 230, duration: '4h 30m' },
    { from: 'Kolhapur', to: 'Mumbai', distance: 370, duration: '7h' },
    { from: 'Kolhapur', to: 'Nanded', distance: 320, duration: '6h 30m' },
    { from: 'Kolhapur', to: 'Solapur', distance: 190, duration: '4h' },
    { from: 'Nanded', to: 'Kolhapur', distance: 320, duration: '6h 30m' },
    { from: 'Nanded', to: 'Pune', distance: 380, duration: '7h' },
    { from: 'Nanded', to: 'Mumbai', distance: 510, duration: '9h' },
    { from: 'Nanded', to: 'Hyderabad', distance: 270, duration: '5h' },
    { from: 'Nagpur', to: 'Mumbai', distance: 800, duration: '14h' },
    { from: 'Nagpur', to: 'Pune', distance: 710, duration: '12h' },
    { from: 'Nashik', to: 'Mumbai', distance: 170, duration: '4h' },
    { from: 'Nashik', to: 'Pune', distance: 210, duration: '4h 30m' },
    { from: 'Solapur', to: 'Pune', distance: 260, duration: '5h' },
    { from: 'Solapur', to: 'Mumbai', distance: 410, duration: '7h 30m' },
    
    // Karnataka routes
    { from: 'Bengaluru', to: 'Mysuru', distance: 145, duration: '3h' },
    { from: 'Bengaluru', to: 'Mangaluru', distance: 350, duration: '7h' },
    { from: 'Bengaluru', to: 'Hubli-Dharwad', distance: 410, duration: '7h 30m' },
    { from: 'Bengaluru', to: 'Belagavi', distance: 480, duration: '8h' },
    { from: 'Mysuru', to: 'Bengaluru', distance: 145, duration: '3h' },
    { from: 'Mangaluru', to: 'Bengaluru', distance: 350, duration: '7h' },
    
    // Tamil Nadu routes
    { from: 'Chennai', to: 'Coimbatore', distance: 500, duration: '8h' },
    { from: 'Chennai', to: 'Madurai', distance: 460, duration: '7h 30m' },
    { from: 'Chennai', to: 'Tiruchirappalli', distance: 330, duration: '5h 30m' },
    { from: 'Chennai', to: 'Salem', distance: 340, duration: '5h 30m' },
    { from: 'Chennai', to: 'Vellore', distance: 140, duration: '3h' },
    { from: 'Coimbatore', to: 'Chennai', distance: 500, duration: '8h' },
    { from: 'Madurai', to: 'Chennai', distance: 460, duration: '7h 30m' },
    
    // Telangana & Andhra routes
    { from: 'Hyderabad', to: 'Vijayawada', distance: 275, duration: '4h 30m' },
    { from: 'Hyderabad', to: 'Visakhapatnam', distance: 620, duration: '10h' },
    { from: 'Hyderabad', to: 'Tirupati', distance: 560, duration: '9h' },
    { from: 'Hyderabad', to: 'Guntur', distance: 240, duration: '4h' },
    { from: 'Hyderabad', to: 'Nellore', distance: 450, duration: '7h 30m' },
    { from: 'Vijayawada', to: 'Hyderabad', distance: 275, duration: '4h 30m' },
    { from: 'Visakhapatnam', to: 'Hyderabad', distance: 620, duration: '10h' },
    
    // Kerala routes
    { from: 'Kochi', to: 'Thiruvananthapuram', distance: 220, duration: '4h' },
    { from: 'Kochi', to: 'Kozhikode', distance: 190, duration: '3h 30m' },
    { from: 'Thiruvananthapuram', to: 'Kochi', distance: 220, duration: '4h' },
    { from: 'Kozhikode', to: 'Kochi', distance: 190, duration: '3h 30m' },
    
    // Delhi NCR routes
    { from: 'Delhi', to: 'Jaipur', distance: 280, duration: '5h' },
    { from: 'Delhi', to: 'Chandigarh', distance: 250, duration: '4h 30m' },
    { from: 'Delhi', to: 'Agra', distance: 230, duration: '4h' },
    { from: 'Delhi', to: 'Lucknow', distance: 550, duration: '9h' },
    { from: 'Delhi', to: 'Dehradun', distance: 250, duration: '5h' },
    { from: 'Delhi', to: 'Shimla', distance: 350, duration: '7h' },
    { from: 'Jaipur', to: 'Delhi', distance: 280, duration: '5h' },
    { from: 'Chandigarh', to: 'Delhi', distance: 250, duration: '4h 30m' },
    
    // Uttar Pradesh routes
    { from: 'Lucknow', to: 'Kanpur', distance: 80, duration: '2h' },
    { from: 'Lucknow', to: 'Varanasi', distance: 300, duration: '5h' },
    { from: 'Lucknow', to: 'Agra', distance: 360, duration: '6h' },
    { from: 'Kanpur', to: 'Lucknow', distance: 80, duration: '2h' },
    { from: 'Varanasi', to: 'Lucknow', distance: 300, duration: '5h' },
    { from: 'Agra', to: 'Delhi', distance: 230, duration: '4h' },
    
    // Rajasthan routes
    { from: 'Jaipur', to: 'Jodhpur', distance: 335, duration: '6h' },
    { from: 'Jaipur', to: 'Udaipur', distance: 400, duration: '7h' },
    { from: 'Jaipur', to: 'Kota', distance: 250, duration: '4h 30m' },
    { from: 'Jodhpur', to: 'Jaipur', distance: 335, duration: '6h' },
    { from: 'Udaipur', to: 'Jaipur', distance: 400, duration: '7h' },
    
    // Gujarat routes
    { from: 'Ahmedabad', to: 'Surat', distance: 265, duration: '4h 30m' },
    { from: 'Ahmedabad', to: 'Vadodara', distance: 110, duration: '2h' },
    { from: 'Ahmedabad', to: 'Rajkot', distance: 215, duration: '4h' },
    { from: 'Surat', to: 'Ahmedabad', distance: 265, duration: '4h 30m' },
    { from: 'Surat', to: 'Mumbai', distance: 280, duration: '5h' },
    { from: 'Vadodara', to: 'Ahmedabad', distance: 110, duration: '2h' },
    
    // West Bengal routes
    { from: 'Kolkata', to: 'Durgapur', distance: 160, duration: '3h' },
    { from: 'Kolkata', to: 'Siliguri', distance: 560, duration: '10h' },
    { from: 'Kolkata', to: 'Asansol', distance: 210, duration: '4h' },
    { from: 'Durgapur', to: 'Kolkata', distance: 160, duration: '3h' },
    
    // Bihar routes
    { from: 'Patna', to: 'Gaya', distance: 100, duration: '2h 30m' },
    { from: 'Patna', to: 'Muzaffarpur', distance: 70, duration: '2h' },
    { from: 'Patna', to: 'Bhagalpur', distance: 220, duration: '4h 30m' },
    { from: 'Gaya', to: 'Patna', distance: 100, duration: '2h 30m' },
    
    // MP routes
    { from: 'Bhopal', to: 'Indore', distance: 195, duration: '3h 30m' },
    { from: 'Bhopal', to: 'Jabalpur', distance: 340, duration: '6h' },
    { from: 'Bhopal', to: 'Gwalior', distance: 420, duration: '7h' },
    { from: 'Indore', to: 'Bhopal', distance: 195, duration: '3h 30m' },
    { from: 'Jabalpur', to: 'Bhopal', distance: 340, duration: '6h' },
    
    // Inter-state major routes
    { from: 'Bengaluru', to: 'Chennai', distance: 350, duration: '6h' },
    { from: 'Bengaluru', to: 'Hyderabad', distance: 575, duration: '9h' },
    { from: 'Bengaluru', to: 'Kochi', distance: 550, duration: '9h' },
    { from: 'Chennai', to: 'Bengaluru', distance: 350, duration: '6h' },
    { from: 'Chennai', to: 'Hyderabad', distance: 630, duration: '10h' },
    { from: 'Hyderabad', to: 'Bengaluru', distance: 575, duration: '9h' },
    { from: 'Hyderabad', to: 'Chennai', distance: 630, duration: '10h' },
    { from: 'Mumbai', to: 'Hyderabad', distance: 710, duration: '12h' },
    { from: 'Mumbai', to: 'Bengaluru', distance: 985, duration: '16h' },
    { from: 'Mumbai', to: 'Goa', distance: 580, duration: '11h' },
    { from: 'Pune', to: 'Hyderabad', distance: 560, duration: '10h' },
    { from: 'Delhi', to: 'Chandigarh', distance: 250, duration: '4h 30m' },
    { from: 'Delhi', to: 'Manali', distance: 540, duration: '12h' },
    { from: 'Delhi', to: 'Haridwar', distance: 220, duration: '4h 30m' },
  ];

  // Generate buses for popular routes
  popularRoutes.forEach(route => {
    const numBuses = 4 + Math.floor(Math.random() * 6); // 4-9 buses per route
    
    for (let b = 0; b < numBuses; b++) {
      const isPrivate = Math.random() > 0.35;
      let operator;
      
      if (isPrivate) {
        operator = busOperators.private[Math.floor(Math.random() * busOperators.private.length)];
      } else {
        // Choose appropriate state transport
        const fromCity = cities.find(c => c.name === route.from);
        const toCity = cities.find(c => c.name === route.to);
        
        if (fromCity && toCity && fromCity.state === toCity.state) {
          operator = `${fromCity.state} RTC`;
        } else {
          const regions = Object.keys(busOperators).filter(k => k !== 'private');
          const region = regions[Math.floor(Math.random() * regions.length)];
          operator = busOperators[region][Math.floor(Math.random() * busOperators[region].length)];
        }
      }

      const busType = ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater', 'Volvo AC', 'Scania AC'][Math.floor(Math.random() * 6)];
      const basePrice = Math.floor(route.distance * (2 + Math.random() * 2));
      
      // Multiple departure times throughout the day
      const depHour = Math.floor(Math.random() * 24);
      const depMin = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
      
      // Parse duration to minutes and add some variance
      const durationMatch = route.duration.match(/(\d+)h\s*(\d+)m/);
      const baseDuration = durationMatch ? parseInt(durationMatch[1]) * 60 + parseInt(durationMatch[2]) : 300;
      const actualDuration = baseDuration + Math.floor(Math.random() * 60 - 30);
      const hours = Math.floor(actualDuration / 60);
      const mins = actualDuration % 60;
      
      buses.push({
        id: `bus_${busId.toString().padStart(4, '0')}`,
        operator,
        busType,
        from: { 
          city: route.from, 
          state: (cities.find(c => c.name === route.from) || {}).state || 'Unknown',
          coordinates: cityCoordinates[route.from] || null
        },
        to: { 
          city: route.to, 
          state: (cities.find(c => c.name === route.to) || {}).state || 'Unknown',
          coordinates: cityCoordinates[route.to] || null
        },
        departureTime: `${depHour.toString().padStart(2, '0')}:${depMin.toString().padStart(2, '0')}`,
        arrivalTime: calculateArrivalTime(depHour, depMin, actualDuration),
        duration: `${hours}h ${mins}m`,
        price: basePrice + Math.floor(Math.random() * 200 - 100),
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        reviews: Math.floor(50 + Math.random() * 2000),
        amenities: ['WiFi', 'Charging Point', 'Water Bottle', 'Blanket', 'Reading Light', 'Mirror'].slice(0, 2 + Math.floor(Math.random() * 4)),
        seatsAvailable: Math.floor(8 + Math.random() * 32)
      });
      
      busId++;
    }
  });

  // Add more intrastate buses for all cities
  const states = getAllStates();
  states.forEach(state => {
    const stateCities = getCitiesByState(state);
    if (stateCities.length >= 2) {
      for (let i = 0; i < stateCities.length; i++) {
        for (let j = 0; j < stateCities.length; j++) {
          if (i !== j && Math.random() > 0.6) { // 40% chance for each pair
            const operator = `${state} RTC`;
            const distance = 50 + Math.floor(Math.random() * 300);
            const duration = 1 + Math.floor(distance / 60);
            
            buses.push({
              id: `bus_${busId.toString().padStart(4, '0')}`,
              operator,
              busType: Math.random() > 0.5 ? 'AC Seater' : 'Non-AC Seater',
              from: { city: stateCities[i].name, state },
              to: { city: stateCities[j].name, state },
              departureTime: `${5 + Math.floor(Math.random() * 18)}:${[0, 15, 30, 45][Math.floor(Math.random() * 4)]}`,
              arrivalTime: `${(5 + Math.floor(Math.random() * 18) + duration) % 24}:00`,
              duration: `${duration}h ${Math.floor(Math.random() * 60)}m`,
              price: Math.floor(distance * (1.5 + Math.random())),
              rating: (3.5 + Math.random() * 1.5).toFixed(1),
              reviews: Math.floor(20 + Math.random() * 500),
              amenities: ['Charging Point', 'Water Bottle'].slice(0, 1 + Math.floor(Math.random() * 2)),
              seatsAvailable: Math.floor(10 + Math.random() * 30)
            });
            busId++;
          }
        }
      }
    }
  });

  return buses;
};

// Train types and classes
const trainClasses = {
  '1A': { name: 'First AC (1A)', multiplier: 5, seats: 18 },
  '2A': { name: 'Second AC (2A)', multiplier: 3.5, seats: 46 },
  '3A': { name: 'Third AC (3A)', multiplier: 2.5, seats: 64 },
  'SL': { name: 'Sleeper (SL)', multiplier: 1, seats: 72 },
  'CC': { name: 'AC Chair Car (CC)', multiplier: 2, seats: 78 },
  '2S': { name: 'Second Sitting (2S)', multiplier: 0.5, seats: 120 }
};

// Popular Indian trains with real train numbers
const popularTrains = [
  // Rajdhani Express (Premium)
  { number: '12951', name: 'Mumbai Rajdhani', from: 'Mumbai', to: 'Delhi', distance: 1384, duration: '15h 50m', type: 'Rajdhani' },
  { number: '12953', name: 'August Kranti Rajdhani', from: 'Mumbai', to: 'Delhi', distance: 1377, duration: '16h 10m', type: 'Rajdhani' },
  { number: '12301', name: 'Howrah Rajdhani', from: 'Delhi', to: 'Kolkata', distance: 1445, duration: '17h 05m', type: 'Rajdhani' },
  { number: '12305', name: 'Howrah Rajdhani', from: 'Kolkata', to: 'Delhi', distance: 1445, duration: '17h 00m', type: 'Rajdhani' },
  { number: '12435', name: 'Patna Rajdhani', from: 'Delhi', to: 'Patna', distance: 1005, duration: '13h 15m', type: 'Rajdhani' },
  { number: '12309', name: 'Raipur Rajdhani', from: 'Delhi', to: 'Raipur', distance: 1105, duration: '16h 20m', type: 'Rajdhani' },

  // Shatabdi Express (Day trains)
  { number: '12001', name: 'Bhopal Shatabdi', from: 'Delhi', to: 'Bhopal', distance: 705, duration: '08h 15m', type: 'Shatabdi' },
  { number: '12003', name: 'Lucknow Shatabdi', from: 'Delhi', to: 'Lucknow', distance: 495, duration: '06h 45m', type: 'Shatabdi' },
  { number: '12009', name: 'Ahmedabad Shatabdi', from: 'Mumbai', to: 'Ahmedabad', distance: 530, duration: '06h 50m', type: 'Shatabdi' },
  { number: '12015', name: 'Ajmer Shatabdi', from: 'Delhi', to: 'Jaipur', distance: 308, duration: '04h 45m', type: 'Shatabdi' },
  { number: '12029', name: 'Chandigarh Shatabdi', from: 'Delhi', to: 'Chandigarh', distance: 248, duration: '03h 25m', type: 'Shatabdi' },

  // Duronto Express
  { number: '12213', name: 'Yesvantpur Duronto', from: 'Bengaluru', to: 'Delhi', distance: 2165, duration: '30h 15m', type: 'Duronto' },
  { number: '12219', name: 'Secunderabad Duronto', from: 'Mumbai', to: 'Hyderabad', distance: 710, duration: '10h 30m', type: 'Duronto' },
  { number: '12241', name: 'Chennai Duronto', from: 'Kolkata', to: 'Chennai', distance: 1385, duration: '20h 00m', type: 'Duronto' },

  // Superfast Express
  { number: '12137', name: 'Punjab Mail', from: 'Mumbai', to: 'Delhi', distance: 1384, duration: '18h 30m', type: 'Superfast' },
  { number: '12615', name: 'Grand Trunk Express', from: 'Delhi', to: 'Chennai', distance: 2175, duration: '32h 15m', type: 'Superfast' },
  { number: '12621', name: 'Tamil Nadu Express', from: 'Delhi', to: 'Chennai', distance: 2180, duration: '31h 45m', type: 'Superfast' },
  { number: '12957', name: 'Swarna Jayanti Rajdhani', from: 'Ahmedabad', to: 'Delhi', distance: 940, duration: '13h 45m', type: 'Rajdhani' },
  { number: '12259', name: 'Sealdah Duronto', from: 'Delhi', to: 'Kolkata', distance: 1455, duration: '17h 30m', type: 'Duronto' },

  // Popular interstate routes
  { number: '12163', name: 'Chennai Express', from: 'Mumbai', to: 'Chennai', distance: 1280, duration: '21h 30m', type: 'Superfast' },
  { number: '11301', name: 'Udyan Express', from: 'Mumbai', to: 'Bengaluru', distance: 1135, duration: '22h 15m', type: 'Mail/Express' },
  { number: '12701', name: 'Hussainsagar Express', from: 'Mumbai', to: 'Hyderabad', distance: 710, duration: '14h 30m', type: 'Superfast' },
  { number: '16529', name: 'Udyan Express', from: 'Bengaluru', to: 'Mumbai', distance: 1135, duration: '23h 00m', type: 'Mail/Express' },
  { number: '12809', name: 'Howrah Mail', from: 'Mumbai', to: 'Kolkata', distance: 1965, duration: '28h 30m', type: 'Superfast' },
  { number: '12105', name: 'Vidarbha Express', from: 'Mumbai', to: 'Nagpur', distance: 800, duration: '14h 00m', type: 'Superfast' },
  
  // Maharashtra routes
  { number: '11007', name: 'Deccan Express', from: 'Mumbai', to: 'Pune', distance: 192, duration: '03h 25m', type: 'Mail/Express' },
  { number: '12123', name: 'Deccan Queen', from: 'Mumbai', to: 'Pune', distance: 192, duration: '03h 15m', type: 'Superfast' },
  { number: '11403', name: 'Kolhapur Express', from: 'Pune', to: 'Kolhapur', distance: 230, duration: '05h 15m', type: 'Mail/Express' },
  { number: '11404', name: 'Pune Express', from: 'Kolhapur', to: 'Pune', distance: 230, duration: '05h 00m', type: 'Mail/Express' },
  { number: '17613', name: 'PNVL Nanded Express', from: 'Mumbai', to: 'Nanded', distance: 510, duration: '11h 30m', type: 'Mail/Express' },
  { number: '17614', name: 'NED PNVL Express', from: 'Nanded', to: 'Mumbai', distance: 510, duration: '11h 45m', type: 'Mail/Express' },
  
  // North India
  { number: '12004', name: 'Lucknow Swarna Shatabdi', from: 'Lucknow', to: 'Delhi', distance: 495, duration: '06h 30m', type: 'Shatabdi' },
  { number: '12229', name: 'Lucknow Mail', from: 'Delhi', to: 'Lucknow', distance: 495, duration: '07h 15m', type: 'Mail/Express' },
  { number: '12553', name: 'Vaishali Express', from: 'Delhi', to: 'Patna', distance: 1005, duration: '15h 30m', type: 'Superfast' },
  { number: '13007', name: 'Udyan Abha Toofan Express', from: 'Kolkata', to: 'Delhi', distance: 1465, duration: '26h 00m', type: 'Mail/Express' },
  
  // South India
  { number: '12639', name: 'Brindavan Express', from: 'Chennai', to: 'Bengaluru', distance: 360, duration: '06h 15m', type: 'Superfast' },
  { number: '12609', name: 'Bengaluru Express', from: 'Chennai', to: 'Mysuru', distance: 450, duration: '08h 30m', type: 'Superfast' },
  { number: '12673', name: 'Cheran Express', from: 'Chennai', to: 'Coimbatore', distance: 500, duration: '08h 45m', type: 'Superfast' },
  { number: '16021', name: 'Kaveri Express', from: 'Chennai', to: 'Mysuru', distance: 460, duration: '08h 00m', type: 'Mail/Express' },
  { number: '12623', name: 'Trivandrum Mail', from: 'Chennai', to: 'Thiruvananthapuram', distance: 725, duration: '12h 30m', type: 'Mail/Express' },
  
  // Gujarat & Rajasthan
  { number: '12925', name: 'Paschim Express', from: 'Mumbai', to: 'Ahmedabad', distance: 530, duration: '07h 30m', type: 'Superfast' },
  { number: '19023', name: 'FZR Janata Express', from: 'Mumbai', to: 'Jaipur', distance: 950, duration: '16h 00m', type: 'Mail/Express' },
  { number: '12915', name: 'Ashram Express', from: 'Delhi', to: 'Ahmedabad', distance: 940, duration: '13h 30m', type: 'Superfast' },
  { number: '12958', name: 'ADI Rajdhani', from: 'Ahmedabad', to: 'Delhi', distance: 940, duration: '13h 30m', type: 'Rajdhani' },
  
  // East India
  { number: '12877', name: 'NDLS Garib Rath', from: 'Ranchi', to: 'Delhi', distance: 1205, duration: '20h 15m', type: 'Garib Rath' },
  { number: '12817', name: 'Jharkhand Swarna Jayanti Express', from: 'Ranchi', to: 'Delhi', distance: 1205, duration: '19h 30m', type: 'Superfast' },
  { number: '12831', name: 'BBS Garib Rath', from: 'Bhubaneswar', to: 'Delhi', distance: 1665, duration: '26h 00m', type: 'Garib Rath' },
  
  // Additional popular routes
  { number: '12723', name: 'Telangana Express', from: 'Hyderabad', to: 'Delhi', distance: 1570, duration: '24h 30m', type: 'Superfast' },
  { number: '12724', name: 'Telangana Express', from: 'Delhi', to: 'Hyderabad', distance: 1570, duration: '24h 45m', type: 'Superfast' },
  { number: '12649', name: 'Sampark Kranti', from: 'Bengaluru', to: 'Delhi', distance: 2165, duration: '32h 00m', type: 'Superfast' },
  { number: '12431', name: 'Rajdhani Express', from: 'Trivandrum', to: 'Delhi', distance: 2625, duration: '42h 30m', type: 'Rajdhani' },
  { number: '16345', name: 'Netravati Express', from: 'Mumbai', to: 'Thiruvananthapuram', distance: 1470, duration: '27h 00m', type: 'Mail/Express' },
];



// Generate comprehensive train database
const generateTrains = () => {
  const cities = getAllCities();
  const trains = [];
  let trainId = 1;

  // Generate trains from popular trains list
  popularTrains.forEach(trainData => {
    // Parse duration
    const durationMatch = trainData.duration.match(/(\d+)h\s*(\d+)m/);
    const durationMins = durationMatch ? parseInt(durationMatch[1]) * 60 + parseInt(durationMatch[2]) : 600;
    const hours = Math.floor(durationMins / 60);
    const mins = durationMins % 60;
    
    // Available classes based on train type
    let availableClasses;
    if (trainData.type === 'Rajdhani' || trainData.type === 'Duronto') {
      availableClasses = ['1A', '2A', '3A'];
    } else if (trainData.type === 'Shatabdi') {
      availableClasses = ['CC', '2S'];
    } else if (trainData.type === 'Garib Rath') {
      availableClasses = ['3A', '2S'];
    } else {
      availableClasses = ['SL', '3A', '2A', '2S'];
    }
    
    // Generate 1-2 departure times
    const numDepartures = 1 + Math.floor(Math.random() * 2);
    
    for (let d = 0; d < numDepartures; d++) {
      const depHour = trainData.type === 'Shatabdi' ? 
        6 + Math.floor(Math.random() * 6) : // Morning for Shatabdi
        Math.floor(Math.random() * 24);
      const depMin = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][Math.floor(Math.random() * 12)];
      
      // Generate classes with availability
      const classes = {};
      availableClasses.forEach(cls => {
        const classInfo = trainClasses[cls];
        const basePrice = Math.floor(trainData.distance * (0.3 + Math.random() * 0.5) * classInfo.multiplier);
        
        classes[cls] = {
          className: classInfo.name,
          price: basePrice,
          available: Math.floor(5 + Math.random() * (classInfo.seats - 10)),
          total: classInfo.seats,
          status: Math.random() > 0.1 ? 'AVAILABLE' : (Math.random() > 0.5 ? 'RAC' : 'WAITLIST')
        };
      });
      
      // Calculate running days
      const runsOn = {
        mon: Math.random() > 0.1,
        tue: Math.random() > 0.1,
        wed: Math.random() > 0.1,
        thu: Math.random() > 0.1,
        fri: Math.random() > 0.1,
        sat: Math.random() > 0.1,
        sun: Math.random() > 0.1
      };
      
      const fromCity = cities.find(c => c.name === trainData.from);
      const toCity = cities.find(c => c.name === trainData.to);
      
      trains.push({
        id: `train_${trainId.toString().padStart(4, '0')}`,
        trainNumber: trainData.number,
        trainName: trainData.name,
        type: trainData.type,
        from: { 
          city: trainData.from, 
          state: fromCity?.state || 'Unknown',
          stationCode: generateStationCode(trainData.from)
        },
        to: { 
          city: trainData.to, 
          state: toCity?.state || 'Unknown',
          stationCode: generateStationCode(trainData.to)
        },
        departureTime: `${depHour.toString().padStart(2, '0')}:${depMin.toString().padStart(2, '0')}`,
        arrivalTime: calculateArrivalTime(depHour, depMin, durationMins),
        duration: `${hours}h ${mins}m`,
        durationMins,
        distance: trainData.distance,
        classes,
        runsOn,
        rating: (3.8 + Math.random() * 1.2).toFixed(1),
        reviews: Math.floor(100 + Math.random() * 3000),
        amenities: ['Pantry Car', 'WiFi', 'Charging Points', 'Bedroll', 'E-Charging'].slice(0, 2 + Math.floor(Math.random() * 3)),
        hasPantry: Math.random() > 0.3,
        avgDelay: `${Math.floor(Math.random() * 30)} mins`,
        platform: Math.floor(1 + Math.random() * 8)
      });
      
      trainId++;
    }
  });

  // Add more intrastate and regional trains
  const states = getAllStates();
  states.forEach(state => {
    const stateCities = getCitiesByState(state);
    if (stateCities.length >= 2) {
      for (let i = 0; i < stateCities.length && i < 8; i++) {
        for (let j = 0; j < stateCities.length && j < 8; j++) {
          if (i !== j && Math.random() > 0.75) { // 25% chance
            const distance = 50 + Math.floor(Math.random() * 400);
            const durationMins = 60 + Math.floor(distance * 1.2);
            const hours = Math.floor(durationMins / 60);
            const mins = durationMins % 60;
            
            const trainNum = `${Math.floor(10000 + Math.random() * 90000)}`;
            
            trains.push({
              id: `train_${trainId.toString().padStart(4, '0')}`,
              trainNumber: trainNum,
              trainName: `${stateCities[i].name} ${stateCities[j].name} Passenger`,
              type: 'Passenger',
              from: { city: stateCities[i].name, state, stationCode: generateStationCode(stateCities[i].name) },
              to: { city: stateCities[j].name, state, stationCode: generateStationCode(stateCities[j].name) },
              departureTime: `${5 + Math.floor(Math.random() * 16)}:${[0, 15, 30, 45][Math.floor(Math.random() * 4)]}`,
              arrivalTime: calculateArrivalTime(5 + Math.floor(Math.random() * 16), 0, durationMins),
              duration: `${hours}h ${mins}m`,
              durationMins,
              distance,
              classes: {
                '2S': {
                  className: 'Second Sitting (2S)',
                  price: Math.floor(distance * 0.25),
                  available: Math.floor(20 + Math.random() * 100),
                  total: 120,
                  status: 'AVAILABLE'
                },
                'SL': {
                  className: 'Sleeper (SL)',
                  price: Math.floor(distance * 0.5),
                  available: Math.floor(10 + Math.random() * 60),
                  total: 72,
                  status: Math.random() > 0.2 ? 'AVAILABLE' : 'RAC'
                }
              },
              runsOn: { mon: true, tue: true, wed: true, thu: true, fri: true, sat: true, sun: true },
              rating: (3.5 + Math.random() * 1.5).toFixed(1),
              reviews: Math.floor(50 + Math.random() * 500),
              amenities: ['Charging Points'],
              hasPantry: false,
              avgDelay: `${Math.floor(Math.random() * 20)} mins`,
              platform: Math.floor(1 + Math.random() * 6)
            });
            
            trainId++;
          }
        }
      }
    }
  });

  return trains;
};

// Generate station code
function generateStationCode(cityName) {
  const stationCodes = {
    'Mumbai': 'CSTM', 'Delhi': 'NDLS', 'Kolkata': 'HWH', 'Chennai': 'MAS',
    'Bengaluru': 'SBC', 'Hyderabad': 'SC', 'Pune': 'PUNE', 'Ahmedabad': 'ADI',
    'Jaipur': 'JP', 'Lucknow': 'LKO', 'Kanpur': 'CNB', 'Nagpur': 'NGP',
    'Patna': 'PNBE', 'Bhopal': 'BPL', 'Indore': 'INDB', 'Vadodara': 'BRC',
    'Surat': 'ST', 'Visakhapatnam': 'VSKP', 'Coimbatore': 'CBE', 'Kochi': 'ERS',
    'Thiruvananthapuram': 'TVC', 'Madurai': 'MDU', 'Vijayawada': 'BZA',
    'Chandigarh': 'CDG', 'Dehradun': 'DDN', 'Agra': 'AGC', 'Varanasi': 'BSB',
    'Kolhapur': 'KOP', 'Nanded': 'NED', 'Nashik': 'NK', 'Solapur': 'SUR',
    'Aurangabad': 'AWB', 'Mysuru': 'MYS', 'Mangaluru': 'MAQ',
    'Hubli-Dharwad': 'UBL', 'Gaya': 'GAYA', 'Ranchi': 'RNC',
    'Bhubaneswar': 'BBS', 'Guwahati': 'GHY', 'Amritsar': 'ASR'
  };
  
  return stationCodes[cityName] || cityName.substring(0, 4).toUpperCase();
}

// Generate hotels with MakeMyTrip-like data
const generateHotels = () => {
  const cities = getAllCities();
  const hotels = [];
  let hotelId = 1;

  const hotelAmenities = [
    'Free WiFi', 'Swimming Pool', 'Gym', 'Spa', 'Restaurant', 'Room Service',
    'Free Parking', 'Airport Shuttle', 'Laundry', 'Bar', 'Business Center',
    'Conference Rooms', '24/7 Front Desk', 'Air Conditioning', 'TV', 'Mini Bar',
    'Safe', 'Elevator', 'Non-smoking Rooms', 'Pet Friendly'
  ];

  const roomTypes = [
    { type: 'Standard Room', baseMultiplier: 1, capacity: 2, size: '200 sq ft', bedType: '1 King Bed' },
    { type: 'Deluxe Room', baseMultiplier: 1.3, capacity: 2, size: '250 sq ft', bedType: '1 King Bed' },
    { type: 'Premium Room', baseMultiplier: 1.6, capacity: 3, size: '300 sq ft', bedType: '2 Queen Beds' },
    { type: 'Executive Suite', baseMultiplier: 2, capacity: 3, size: '400 sq ft', bedType: '1 King Bed + Sofa Bed' },
    { type: 'Presidential Suite', baseMultiplier: 3, capacity: 4, size: '600 sq ft', bedType: '2 King Beds' }
  ];

  cities.forEach((city, index) => {
    const numHotels = 4 + Math.floor(Math.random() * 4);
    
    for (let i = 0; i < numHotels; i++) {
      const category = ['luxury', 'business', 'budget', 'mid'][Math.floor(Math.random() * 4)];
      const chain = hotelChains[category][Math.floor(Math.random() * hotelChains[category].length)];
      
      const basePrice = category === 'luxury' ? 8000 : category === 'business' ? 4000 : category === 'mid' ? 2500 : 1500;
      const stars = category === 'luxury' ? 5 : category === 'business' ? 4 : category === 'mid' ? 3 : 2;
      
      const numAmenities = 5 + Math.floor(Math.random() * 10);
      const selectedAmenities = hotelAmenities.sort(() => 0.5 - Math.random()).slice(0, numAmenities);
      
      const rooms = roomTypes.map(room => ({
        id: `room_${hotelId}_${room.type.replace(/\s/g, '_').toLowerCase()}`,
        type: room.type,
        price: Math.floor(basePrice * room.baseMultiplier),
        capacity: room.capacity,
        size: room.size,
        bedType: room.bedType,
        available: Math.floor(2 + Math.random() * 8),
        amenities: selectedAmenities.slice(0, 3 + Math.floor(Math.random() * 3)),
        refundable: Math.random() > 0.3,
        freeCancellation: Math.random() > 0.4,
        breakfastIncluded: Math.random() > 0.5
      }));

      const reviewCount = Math.floor(100 + Math.random() * 2000);
      const rating = (3.5 + Math.random() * 1.5).toFixed(1);

      hotels.push({
        id: `hotel_${hotelId.toString().padStart(4, '0')}`,
        name: `${chain} ${city.name}`,
        category: `${stars} Star`,
        stars,
        city: city.name,
        state: city.state,
        rating,
        totalReviews: reviewCount,
        address: `${Math.floor(Math.random() * 100)} ${['Main Road', 'City Center', 'Airport Road', 'Beach Road', 'MG Road'][Math.floor(Math.random() * 5)]}, ${city.name}`,
        price: Math.floor(basePrice),
        pricePerNight: Math.floor(basePrice),
        amenities: selectedAmenities,
        images: [
          `https://source.unsplash.com/800x400/?hotel,${category}`,
          `https://source.unsplash.com/800x400/?room,${category}`,
          `https://source.unsplash.com/800x400/?lobby,hotel`,
          `https://source.unsplash.com/800x400/?pool,hotel`
        ],
        rooms,
        description: `Experience luxury and comfort at ${chain} ${city.name}. Located in the heart of the city with world-class amenities and exceptional service.`,
        checkInTime: '12:00 PM',
        checkOutTime: '11:00 AM',
        cancellationPolicy: 'Free cancellation up to 24 hours before check-in',
        contactPhone: `+91 ${Math.floor(10000 + Math.random() * 90000)} ${Math.floor(10000 + Math.random() * 90000)}`,
        contactEmail: `${chain.toLowerCase().replace(/\s/g, '')}.${city.name.toLowerCase()}@hotel.com`,
        landmark: `${['Near Airport', 'City Center', 'Beach Front', 'Shopping Mall', 'Business District'][Math.floor(Math.random() * 5)]}`,
        distanceFromCenter: `${(1 + Math.random() * 10).toFixed(1)} km`,
        isFeatured: Math.random() > 0.7,
        coordinates: {
          lat: 20 + Math.random() * 10,
          lng: 70 + Math.random() * 20
        }
      });
      
      hotelId++;
    }
  });

  return hotels;
};

// Generate restaurants with Swiggy-like data
const generateRestaurants = () => {
  const cities = getAllCities();
  const restaurants = [];
  let restId = 1;

  const cuisineMap = {
    northIndian: ['Butter Chicken', 'Dal Makhani', 'Naan', 'Tandoori Roti', 'Paneer Tikka', 'Rogan Josh'],
    southIndian: ['Masala Dosa', 'Idli Sambar', 'Vada', 'Uttapam', 'Paper Dosa', 'Rava Dosa'],
    chinese: ['Hakka Noodles', 'Fried Rice', 'Manchurian', 'Szechuan Soup', 'Dim Sum', 'Chili Chicken'],
    biryani: ['Hyderabadi Biryani', 'Lucknowi Biryani', 'Kolkata Biryani', 'Egg Biryani', 'Chicken Biryani', 'Mutton Biryani'],
    pizza: ['Margherita Pizza', 'Farmhouse Pizza', 'Veg Extravaganza', 'Pepperoni Pizza', 'Cheese Burst', 'Tandoori Paneer Pizza'],
    burger: ['Veg Whopper', 'Chicken Burger', 'Aloo Tikki Burger', 'Paneer Burger', 'Crispy Veg Burger'],
    rolls: ['Chicken Roll', 'Paneer Roll', 'Egg Roll', 'Kathi Roll', 'Mutton Roll', 'Veg Roll'],
    desserts: ['Gulab Jamun', 'Rasmalai', 'Ice Cream', 'Brownie', 'Kulfi', 'Jalebi'],
    beverages: ['Mango Lassi', 'Masala Chai', 'Cold Coffee', 'Fresh Lime Soda', 'Milkshake', 'Fresh Juice']
  };

  const offers = [
    { text: '50% OFF up to ₹100', code: 'WELCOME50' },
    { text: '20% OFF', code: 'SAVE20' },
    { text: 'Free delivery', code: 'FREEDEL' },
    { text: '₹125 OFF above ₹299', code: 'SAVE125' },
    { text: 'Flat ₹75 OFF', code: 'FLAT75' }
  ];

  cities.forEach(city => {
    const numRestaurants = 5 + Math.floor(Math.random() * 6);
    
    for (let i = 0; i < numRestaurants; i++) {
      const cuisineTypes = Object.keys(cuisineMap);
      const primaryCuisine = cuisineTypes[Math.floor(Math.random() * cuisineTypes.length)];
      const chain = restaurantChains[primaryCuisine]?.[Math.floor(Math.random() * restaurantChains[primaryCuisine].length)] || 'Restaurant';
      
      const isVegOnly = Math.random() > 0.7;
      const deliveryTime = 15 + Math.floor(Math.random() * 45);
      const distance = (1 + Math.random() * 10).toFixed(1);
      
      const menu = [];
      let itemId = 1;
      
      // Generate detailed menu with categories
      Object.entries(cuisineMap).forEach(([category, items]) => {
        if (Math.random() > 0.3) { // Not all restaurants have all categories
          items.forEach(item => {
            if (Math.random() > 0.4) { // Random item selection
              const basePrice = category === 'beverages' || category === 'desserts' ? 
                50 + Math.floor(Math.random() * 150) : 
                100 + Math.floor(Math.random() * 350);
              
              menu.push({
                id: `item_${restId}_${itemId}`,
                name: item,
                category: category.charAt(0).toUpperCase() + category.slice(1),
                price: basePrice,
                veg: isVegOnly || Math.random() > 0.4,
                description: `Delicious ${item} prepared with fresh ingredients`,
                image: `https://source.unsplash.com/300x200/?food,${category}`,
                rating: (3.5 + Math.random() * 1.5).toFixed(1),
                reviews: Math.floor(10 + Math.random() * 200),
                isCustomizable: Math.random() > 0.6,
                addons: Math.random() > 0.7 ? ['Extra Cheese', 'Add-ons', 'Spicy'] : []
              });
              itemId++;
            }
          });
        }
      });

      const restaurantOffer = Math.random() > 0.4 ? offers[Math.floor(Math.random() * offers.length)] : null;

      restaurants.push({
        id: `rest_${restId.toString().padStart(4, '0')}`,
        name: `${chain} - ${city.name}`,
        cuisine: [primaryCuisine.charAt(0).toUpperCase() + primaryCuisine.slice(1), isVegOnly ? 'Pure Veg' : 'Non-Veg'],
        city: city.name,
        state: city.state,
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        totalReviews: Math.floor(100 + Math.random() * 2000),
        deliveryTime: `${deliveryTime}-${deliveryTime + 10} mins`,
        deliveryTimeMins: deliveryTime,
        distance: `${distance} km`,
        priceForTwo: 300 + Math.floor(Math.random() * 700),
        isVegOnly,
        offer: restaurantOffer,
        images: [
          `https://source.unsplash.com/800x400/?restaurant,${primaryCuisine}`,
          `https://source.unsplash.com/800x400/?food,kitchen`
        ],
        menu,
        isOpen: Math.random() > 0.1,
        fssaiLicense: `1234567890${restId.toString().padStart(4, '0')}`,
        address: `${Math.floor(Math.random() * 100)} ${['Main St', 'Market Rd', 'Food Plaza', 'Highway'][Math.floor(Math.random() * 4)]}, ${city.name}`,
        avgCostForTwo: 300 + Math.floor(Math.random() * 700)
      });
      
      restId++;
    }
  });

  return restaurants;
};

// Initialize database
const defaultData = {
  users: [],
  buses: generateBuses(),
  busBookings: [],
  trains: generateTrains(),
  trainBookings: [],
  hotels: generateHotels(),
  hotelBookings: [],
  restaurants: generateRestaurants(),
  foodOrders: [],
  reviews: [],
  hotelReviews: [],
  states: getAllStates(),
  cities: getAllCities()
};

function loadDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.log('Creating new database with comprehensive India data...');
  }
  saveDB(defaultData);
  return defaultData;
}

function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = { loadDB, saveDB };
