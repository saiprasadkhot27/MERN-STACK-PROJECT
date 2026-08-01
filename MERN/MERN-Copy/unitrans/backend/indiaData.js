// Comprehensive India Data - All 28 States + 8 UTs with major districts/cities
const indiaData = {
  "Andhra Pradesh": {
    capital: "Amaravati",
    districts: ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore", "Kurnool", "Rajahmundry", "Kakinada"]
  },
  "Arunachal Pradesh": {
    capital: "Itanagar",
    districts: ["Itanagar", "Naharlagun", "Pasighat", "Namsai", "Bomdila", "Ziro"]
  },
  "Assam": {
    capital: "Dispur",
    districts: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tezpur", "Tinsukia"]
  },
  "Bihar": {
    capital: "Patna",
    districts: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Arrah", "Begusarai", "Katihar"]
  },
  "Chhattisgarh": {
    capital: "Raipur",
    districts: ["Raipur", "Bhilai", "Korba", "Bilaspur", "Durg", "Rajnandgaon"]
  },
  "Goa": {
    capital: "Panaji",
    districts: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda", "Bicholim"]
  },
  "Gujarat": {
    capital: "Gandhinagar",
    districts: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar", "Junagadh"]
  },
  "Haryana": {
    capital: "Chandigarh",
    districts: ["Gurgaon", "Faridabad", "Panipat", "Ambala", "Karnal", "Hisar", "Rohtak", "Yamunanagar"]
  },
  "Himachal Pradesh": {
    capital: "Shimla",
    districts: ["Shimla", "Manali", "Dharamshala", "Solan", "Mandi", "Kullu", "Chamba"]
  },
  "Jharkhand": {
    capital: "Ranchi",
    districts: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar", "Hazaribagh", "Giridih"]
  },
  "Karnataka": {
    capital: "Bengaluru",
    districts: ["Bengaluru", "Mysuru", "Mangaluru", "Hubli-Dharwad", "Belagavi", "Kalaburagi", "Davanagere", "Shivamogga"]
  },
  "Kerala": {
    capital: "Thiruvananthapuram",
    districts: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kollam", "Alappuzha", "Palakkad"]
  },
  "Madhya Pradesh": {
    capital: "Bhopal",
    districts: ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Ratlam", "Satna"]
  },
  "Maharashtra": {
    capital: "Mumbai",
    districts: ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur", "Kolhapur", "Amravati"]
  },
  "Manipur": {
    capital: "Imphal",
    districts: ["Imphal", "Thoubal", "Churachandpur", "Kakching", "Ukhrul"]
  },
  "Meghalaya": {
    capital: "Shillong",
    districts: ["Shillong", "Tura", "Jowai", "Nongstoin", "Baghmara"]
  },
  "Mizoram": {
    capital: "Aizawl",
    districts: ["Aizawl", "Lunglei", "Saiha", "Champhai", "Kolasib"]
  },
  "Nagaland": {
    capital: "Kohima",
    districts: ["Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"]
  },
  "Odisha": {
    capital: "Bhubaneswar",
    districts: ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore"]
  },
  "Punjab": {
    capital: "Chandigarh",
    districts: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Pathankot"]
  },
  "Rajasthan": {
    capital: "Jaipur",
    districts: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", "Ajmer", "Alwar", "Bharatpur"]
  },
  "Sikkim": {
    capital: "Gangtok",
    districts: ["Gangtok", "Namchi", "Gyalshing", "Mangan"]
  },
  "Tamil Nadu": {
    capital: "Chennai",
    districts: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tiruppur", "Erode", "Vellore"]
  },
  "Telangana": {
    capital: "Hyderabad",
    districts: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Ramagundam", "Mahbubnagar"]
  },
  "Tripura": {
    capital: "Agartala",
    districts: ["Agartala", "Udaipur", "Dharmanagar", "Kailasahar", "Belonia"]
  },
  "Uttar Pradesh": {
    capital: "Lucknow",
    districts: ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Varanasi", "Meerut", "Allahabad", "Gorakhpur", "Noida"]
  },
  "Uttarakhand": {
    capital: "Dehradun",
    districts: ["Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rudrapur", "Kashipur", "Rishikesh"]
  },
  "West Bengal": {
    capital: "Kolkata",
    districts: ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Bardhaman", "Malda", "Kharagpur"]
  },
  "Delhi": {
    capital: "New Delhi",
    districts: ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "North East Delhi", "South West Delhi"]
  },
  "Jammu and Kashmir": {
    capital: "Srinagar",
    districts: ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Sopore", "Pulwama", "Udhampur"]
  },
  "Ladakh": {
    capital: "Leh",
    districts: ["Leh", "Kargil"]
  },
  "Puducherry": {
    capital: "Puducherry",
    districts: ["Puducherry", "Karaikal", "Yanam", "Mahe"]
  },
  "Chandigarh": {
    capital: "Chandigarh",
    districts: ["Chandigarh"]
  }
};

// All cities flattened for easy access
const getAllCities = () => {
  const cities = [];
  Object.entries(indiaData).forEach(([state, data]) => {
    data.districts.forEach(district => {
      cities.push({
        name: district,
        state: state,
        type: data.capital === district ? 'Capital' : 'District'
      });
    });
  });
  return cities;
};

// Major Indian cities with GPS coordinates
const cityCoordinates = {
  'Mumbai': { lat: 19.0760, lng: 72.8777, state: 'Maharashtra' },
  'Delhi': { lat: 28.7041, lng: 77.1025, state: 'Delhi' },
  'Bangalore': { lat: 12.9716, lng: 77.5946, state: 'Karnataka' },
  'Chennai': { lat: 13.0827, lng: 80.2707, state: 'Tamil Nadu' },
  'Kolkata': { lat: 22.5726, lng: 88.3639, state: 'West Bengal' },
  'Pune': { lat: 18.5204, lng: 73.8567, state: 'Maharashtra' },
  'Hyderabad': { lat: 17.3850, lng: 78.4867, state: 'Telangana' },
  'Ahmedabad': { lat: 23.0225, lng: 72.5714, state: 'Gujarat' },
  'Jaipur': { lat: 26.9124, lng: 75.7873, state: 'Rajasthan' },
  'Lucknow': { lat: 26.8467, lng: 80.9462, state: 'Uttar Pradesh' },
  'Kolhapur': { lat: 16.7050, lng: 74.2433, state: 'Maharashtra' },
  'Nanded': { lat: 19.1383, lng: 77.3210, state: 'Maharashtra' },
  'Nagpur': { lat: 21.1458, lng: 79.0882, state: 'Maharashtra' },
  'Nashik': { lat: 19.9975, lng: 73.7898, state: 'Maharashtra' },
  'Solapur': { lat: 17.6599, lng: 75.9064, state: 'Maharashtra' },
  'Mysuru': { lat: 12.2958, lng: 76.6394, state: 'Karnataka' },
  'Mangaluru': { lat: 12.9141, lng: 74.8560, state: 'Karnataka' },
  'Coimbatore': { lat: 11.0168, lng: 76.9558, state: 'Tamil Nadu' },
  'Madurai': { lat: 9.9252, lng: 78.1198, state: 'Tamil Nadu' },
  'Chandigarh': { lat: 30.7333, lng: 76.7794, state: 'Chandigarh' },
  'Bhopal': { lat: 23.2599, lng: 77.4126, state: 'Madhya Pradesh' },
  'Patna': { lat: 25.5941, lng: 85.1376, state: 'Bihar' },
  'Indore': { lat: 22.7196, lng: 75.8577, state: 'Madhya Pradesh' },
  'Vadodara': { lat: 22.3072, lng: 73.1812, state: 'Gujarat' },
  'Surat': { lat: 21.1702, lng: 72.8311, state: 'Gujarat' },
  'Agra': { lat: 27.1767, lng: 78.0081, state: 'Uttar Pradesh' },
  'Dehradun': { lat: 30.3165, lng: 78.0322, state: 'Uttarakhand' },
  'Shimla': { lat: 31.1048, lng: 77.1734, state: 'Himachal Pradesh' },
  'Goa': { lat: 15.2993, lng: 74.1240, state: 'Goa' },
  'Kochi': { lat: 9.9312, lng: 76.2673, state: 'Kerala' },
  'Trivandrum': { lat: 8.5241, lng: 76.9366, state: 'Kerala' },
  'Bhubaneswar': { lat: 20.2961, lng: 85.8245, state: 'Odisha' },
  'Guwahati': { lat: 26.1445, lng: 91.7362, state: 'Assam' },
  'Ranchi': { lat: 23.3441, lng: 85.3096, state: 'Jharkhand' },
  'Raipur': { lat: 21.2514, lng: 81.6296, state: 'Chhattisgarh' },
  'Amritsar': { lat: 31.6340, lng: 74.8723, state: 'Punjab' },
  'Ludhiana': { lat: 30.9010, lng: 75.8573, state: 'Punjab' },
  'Jalandhar': { lat: 31.3260, lng: 75.5762, state: 'Punjab' },
  'Varanasi': { lat: 25.3176, lng: 82.9739, state: 'Uttar Pradesh' },
  'Kanpur': { lat: 26.4499, lng: 80.3319, state: 'Uttar Pradesh' },
  'Gurgaon': { lat: 28.4595, lng: 77.0266, state: 'Haryana' },
  'Faridabad': { lat: 28.4089, lng: 77.3178, state: 'Haryana' }
};

// Get cities by state
const getCitiesByState = (state) => {
  return indiaData[state]?.districts.map(district => ({
    name: district,
    state: state,
    type: indiaData[state].capital === district ? 'Capital' : 'District'
  })) || [];
};

// Get all states
const getAllStates = () => Object.keys(indiaData);

module.exports = { indiaData, getAllCities, getCitiesByState, getAllStates, cityCoordinates };
