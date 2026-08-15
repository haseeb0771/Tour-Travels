const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const mongoose = require("mongoose");
const Tour = require("./src/models/Tour");

const tours = [
  {
    title: "Skardu Valley Exploration",
    destination: "Skardu",
    region: "Gilgit-Baltistan",
    price: 35000,
    duration: "7 Days",
    coverImage:
      "https://images.unsplash.com/photo-1658938221509-5ff328504d20?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHw2fHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 12,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-07"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-07"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Explore the breathtaking Skardu Valley with crystal clear lakes, majestic peaks, and the legendary Deosai Plains. Enjoy camping under the stars and trekking through some of the most beautiful landscapes in Pakistan.",
    badges: ["Popular", "Best Seller"],
    included: [
      "Hotel accommodation",
      "All meals",
      "Professional guide",
      "Transportation",
      "Camping equipment",
    ],
    excluded: ["Personal expenses", "Travel insurance", "Tips"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Skardu",
        description:
          "Arrive at Skardu airport, transfer to hotel, evening walk by the Indus River.",
      },
      {
        day: "Day 2",
        title: "Shangrila Resort & Kachura Lake",
        description:
          "Visit the famous Shangrila Resort and the serene Upper Kachura Lake.",
      },
      {
        day: "Day 3",
        title: "Deosai Plains",
        description:
          "Full day trip to Deosai National Park, the second highest plateau in the world.",
      },
      {
        day: "Day 4",
        title: "Shigar Valley & Fort",
        description:
          "Explore the historic Shigar Fort and the beautiful Shigar Valley.",
      },
      {
        day: "Day 5",
        title: "Blancho & Manthokha Waterfall",
        description:
          "Visit Blancho Valley and the stunning Manthokha Waterfall.",
      },
      {
        day: "Day 6",
        title: "Katpana Cold Desert",
        description:
          "Visit the Cold Desert and nearby sand dunes, evening bonfire.",
      },
      {
        day: "Day 7",
        title: "Departure",
        description:
          "Morning free for shopping, transfer to airport for departure.",
      },
    ],
  },
  {
    title: "Swat Valley Tour",
    destination: "Swat",
    region: "Khyber Pakhtunkhwa",
    price: 28000,
    duration: "5 Days",
    coverImage:
      "https://images.unsplash.com/photo-1630504654807-11dc48383d80?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHw3fHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 15,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-05"),
        totalSeats: 15,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-05"),
        totalSeats: 15,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Discover the Switzerland of the East with lush green meadows, snow-capped peaks, and ancient Buddhist heritage. This tour covers all the major attractions of the beautiful Swat Valley.",
    badges: ["Popular"],
    included: ["Hotel stay", "Breakfast and dinner", "Transportation", "Guide"],
    excluded: ["Lunch", "Personal expenses", "Buddhist site entry fees"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Swat",
        description: "Arrive in Mingora, check into hotel, visit Swat Museum.",
      },
      {
        day: "Day 2",
        title: "Malam Jabba",
        description:
          "Full day trip to Malam Jabba ski resort with chairlift ride.",
      },
      {
        day: "Day 3",
        title: "Kalam Valley",
        description:
          "Drive to Kalam Valley, visit Ushu Forest and Mahodand Lake.",
      },
      {
        day: "Day 4",
        title: "Buddhist Stupas",
        description:
          "Visit ancient Buddhist stupas and monasteries in the area.",
      },
      {
        day: "Day 5",
        title: "Departure",
        description: "Morning walk in Mingora bazaar, depart for Islamabad.",
      },
    ],
  },
  {
    title: "Naran Kaghan Adventure",
    destination: "Naran",
    region: "Khyber Pakhtunkhwa",
    price: 25000,
    duration: "4 Days",
    coverImage:
      "https://images.unsplash.com/photo-1631037684309-903760498a39?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxfHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 14,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-04"),
        totalSeats: 14,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-04"),
        totalSeats: 14,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Experience the serene lakes, pine forests, and the breathtaking Saif-ul-Malook Lake. This adventure tour takes you through the most scenic valleys of Khyber Pakhtunkhwa.",
    badges: ["Budget Friendly"],
    included: ["Transportation", "Hotel accommodation", "Guide", "All meals"],
    excluded: ["Jeep rental for lake", "Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Drive to Naran",
        description: "Scenic drive from Islamabad through Balakot to Naran.",
      },
      {
        day: "Day 2",
        title: "Saif-ul-Malook Lake",
        description: "Trek or jeep ride to the legendary Saif-ul-Malook Lake.",
      },
      {
        day: "Day 3",
        title: "Lulusar Lake",
        description: "Visit Lulusar Lake and the beautiful Babusar Pass.",
      },
      {
        day: "Day 4",
        title: "Return",
        description: "Drive back to Islamabad with stops at scenic viewpoints.",
      },
    ],
  },
  {
    title: "Kumrat Valley Retreat",
    destination: "Kumrat",
    region: "Khyber Pakhtunkhwa",
    price: 32000,
    duration: "6 Days",
    coverImage:
      "https://images.unsplash.com/photo-1661668859065-90bde0a13810?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwyfHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 10,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-06"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-06"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Escape to the hidden gem of Pakistan with dense pine forests, gushing rivers, and panoramic Hindu Kush views. A perfect retreat for nature lovers and photographers.",
    badges: ["Hidden Gem"],
    included: ["Camping gear", "All meals", "Guide", "Transport from Dir"],
    excluded: ["Personal expenses", "Porters"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Dir",
        description: "Travel to Dir and transfer to Kumrat Valley.",
      },
      {
        day: "Day 2",
        title: "Kumrat Jungle",
        description: "Explore the dense pine forests and riverside camping.",
      },
      {
        day: "Day 3",
        title: "Katora Lake Trek",
        description: "Trek to the beautiful Katora Lake.",
      },
      {
        day: "Day 4",
        title: "Panjkora River",
        description: "Fishing and picnicking by the Panjkora River.",
      },
      {
        day: "Day 5",
        title: "Local Villages",
        description: "Visit nearby villages and experience local culture.",
      },
      {
        day: "Day 6",
        title: "Departure",
        description: "Breakfast and departure back to Dir.",
      },
    ],
  },
  {
    title: "Hunza Valley Discovery",
    destination: "Hunza",
    region: "Gilgit-Baltistan",
    price: 45000,
    duration: "8 Days",
    coverImage:
      "https://images.unsplash.com/photo-1584562995253-9de7c2a45982?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwzfHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 12,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-08"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-08"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Discover the legendary Hunza Valley with ancient forts, terraced fields, and breathtaking views of Rakaposhi and Ultar peaks. Experience the rich culture and hospitality of the Hunza people.",
    badges: ["Premium", "Cultural"],
    included: [
      "Hotel stay",
      "All meals",
      "Professional guide",
      "Transportation",
      "Fort entry fees",
    ],
    excluded: ["Personal expenses", "Travel insurance"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Gilgit",
        description: "Fly to Gilgit, drive to Hunza, check into hotel.",
      },
      {
        day: "Day 2",
        title: "Karimabad & Baltit Fort",
        description:
          "Explore Karimabad bazaar and visit the 700-year-old Baltit Fort.",
      },
      {
        day: "Day 3",
        title: "Altit Fort & Eagles Nest",
        description:
          "Visit Altit Fort and watch sunset from Eagles Nest viewpoint.",
      },
      {
        day: "Day 4",
        title: "Attabad Lake & Passu",
        description: "Visit Attabad Lake and the iconic Passu Cones.",
      },
      {
        day: "Day 5",
        title: "Khunjerab Pass",
        description: "Day trip to the China-Pakistan border at Khunjerab Pass.",
      },
      {
        day: "Day 6",
        title: "Hussaini Bridge & Gulmit",
        description:
          "Walk on the Hussaini Suspension Bridge, explore Gulmit Village.",
      },
      {
        day: "Day 7",
        title: "Leisure Day",
        description:
          "Free day for shopping, photography, and local exploration.",
      },
      {
        day: "Day 8",
        title: "Departure",
        description: "Drive to Gilgit airport, fly back to Islamabad.",
      },
    ],
  },
  {
    title: "Fairy Meadows Trek",
    destination: "Fairy Meadows",
    region: "Gilgit-Baltistan",
    price: 38000,
    duration: "5 Days",
    coverImage:
      "https://images.unsplash.com/photo-1626254029056-0ad698f429ad?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHw0fHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 8,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-05"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-05"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Trek to the enchanting Fairy Meadows at the base of Nanga Parbat, the ninth highest mountain in the world. Experience unparalleled natural beauty and adventure.",
    badges: ["Adventure", "Trekking"],
    included: [
      "Camping equipment",
      "All meals",
      "Professional trek guide",
      "Jeep transport",
      "Porters",
    ],
    excluded: ["Personal gear", "Insurance", "Tips"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Chilas",
        description: "Drive from Islamabad to Chilas via Karakoram Highway.",
      },
      {
        day: "Day 2",
        title: "Jeep Ride to Tato",
        description:
          "Exciting jeep ride from Chilas to Tato village, then trek to Fairy Meadows.",
      },
      {
        day: "Day 3",
        title: "Beyal Camp Base",
        description: "Trek to Beyal Camp at the base of Nanga Parbat.",
      },
      {
        day: "Day 4",
        title: "Explore Fairy Meadows",
        description: "Full day exploring Fairy Meadows and photography.",
      },
      {
        day: "Day 5",
        title: "Return",
        description:
          "Descend to Tato, jeep ride back to Chilas, drive to Islamabad.",
      },
    ],
  },
  {
    title: "Gilgit City Tour",
    destination: "Gilgit",
    region: "Gilgit-Baltistan",
    price: 22000,
    duration: "3 Days",
    coverImage:
      "https://images.unsplash.com/photo-1657910956623-bb04437d74b6?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHw1fHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 15,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-03"),
        totalSeats: 15,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-03"),
        totalSeats: 15,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Explore the cultural hub of Gilgit-Baltistan with markets, historical sites, and the confluence of the Indus and Gilgit Rivers. A short but enriching cultural experience.",
    badges: ["Quick Trip"],
    included: ["Hotel", "Breakfast", "Local guide", "City transportation"],
    excluded: ["Lunch and dinner", "Shopping expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival",
        description: "Fly to Gilgit, afternoon city tour and market visit.",
      },
      {
        day: "Day 2",
        title: "River Confluence & Kargah Buddha",
        description:
          "Visit the confluence of Indus and Gilgit rivers and the ancient Kargah Buddha.",
      },
      {
        day: "Day 3",
        title: "Departure",
        description: "Morning visit to local museum, fly back.",
      },
    ],
  },
  {
    title: "Deosai Plains Safari",
    destination: "Deosai",
    region: "Gilgit-Baltistan",
    price: 42000,
    duration: "4 Days",
    coverImage:
      "https://images.unsplash.com/photo-1634633989623-69c2398928de?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHw4fHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 10,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-04"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-04"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Embark on a safari through Deosai National Park, the second highest plateau on Earth. Spot Himalayan brown bears and enjoy vast pristine wilderness.",
    badges: ["Wildlife", "Safari"],
    included: [
      "Jeep safari",
      "Camping",
      "All meals",
      "Wildlife guide",
      "Park fees",
    ],
    excluded: ["Personal expenses", "Sleeping bag"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Skardu",
        description: "Arrive in Skardu, prepare for safari.",
      },
      {
        day: "Day 2",
        title: "Deosai Entry",
        description:
          "Drive to Deosai, set up camp, afternoon wildlife spotting.",
      },
      {
        day: "Day 3",
        title: "Full Day Safari",
        description: "Full day exploring Sheosar Lake and the plains.",
      },
      {
        day: "Day 4",
        title: "Return",
        description: "Morning safari, drive back to Skardu.",
      },
    ],
  },
  {
    title: "Rama Lake Trek",
    destination: "Rama",
    region: "Gilgit-Baltistan",
    price: 18000,
    duration: "2 Days",
    coverImage:
      "https://images.unsplash.com/photo-1630504719433-d31faf326f76?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHw5fHxub3J0aGVybiUyMGFyZWFzfGVufDB8fHx8MTc4NTMyOTMxM3ww&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 12,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-02"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-02"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "A short but rewarding trek to the beautiful Rama Lake near Astore. Surrounded by pine forests with stunning views of Nanga Parbat.",
    badges: ["Weekend Trip"],
    included: ["Guide", "Camping equipment", "Meals", "Transport from Astore"],
    excluded: ["Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Trek to Rama Lake",
        description: "Arrive in Astore, trek to Rama Lake, camp overnight.",
      },
      {
        day: "Day 2",
        title: "Return",
        description: "Morning exploration, descend back to Astore.",
      },
    ],
  },
  {
    title: "Chitral Kalash Festival",
    destination: "Chitral",
    region: "Khyber Pakhtunkhwa",
    price: 40000,
    duration: "6 Days",
    coverImage:
      "https://images.unsplash.com/photo-1662297115734-12fdd59b383b?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxMHx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 10,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-06"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-06"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Experience the unique culture of the Kalash people in the remote valleys of Chitral. Witness their ancient festivals, traditions, and breathtaking mountain scenery.",
    badges: ["Cultural", "Festival"],
    included: [
      "Accommodation",
      "All meals",
      "Cultural guide",
      "Transportation",
      "Festival entry",
    ],
    excluded: ["Personal expenses", "Photography permits"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Chitral",
        description: "Fly to Chitral, check into hotel.",
      },
      {
        day: "Day 2",
        title: "Kalash Valley",
        description: "Drive to Bamboret Valley in Kalash territory.",
      },
      {
        day: "Day 3",
        title: "Festival Day",
        description: "Full day participating in the Kalash festival.",
      },
      {
        day: "Day 4",
        title: "Rumbur & Bumboret",
        description: "Explore the other Kalash valleys.",
      },
      {
        day: "Day 5",
        title: "Chitral City",
        description: "Visit Chitral Fort and local bazaar.",
      },
      {
        day: "Day 6",
        title: "Departure",
        description: "Fly back to Islamabad.",
      },
    ],
  },
  {
    title: "Shangrila Resort Getaway",
    destination: "Skardu",
    region: "Gilgit-Baltistan",
    price: 55000,
    duration: "5 Days",
    coverImage:
      "https://images.unsplash.com/photo-1662800291212-5d31184b861c?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxMXx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 8,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-05"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-05"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "A luxury getaway to the famous Shangrila Resort in Skardu. Enjoy world-class hospitality, beautiful gardens, and the iconic Lower Kachura Lake.",
    badges: ["Luxury", "Relaxation"],
    included: [
      "Luxury resort stay",
      "All meals",
      "Airport transfers",
      "Sightseeing",
    ],
    excluded: ["Flights", "Spa services", "Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival",
        description: "Arrive in Skardu, transfer to Shangrila Resort.",
      },
      {
        day: "Day 2",
        title: "Resort Activities",
        description: "Enjoy resort amenities, boating, and nature walks.",
      },
      {
        day: "Day 3",
        title: "Sightseeing",
        description: "Visit nearby attractions including Kachura Lake.",
      },
      {
        day: "Day 4",
        title: "Leisure",
        description: "Full day at leisure for relaxation and photography.",
      },
      {
        day: "Day 5",
        title: "Departure",
        description: "Breakfast and transfer to airport.",
      },
    ],
  },
  {
    title: "Kaghan Valley Expedition",
    destination: "Kaghan",
    region: "Khyber Pakhtunkhwa",
    price: 30000,
    duration: "5 Days",
    coverImage:
      "https://images.unsplash.com/photo-1687864460716-e487478dbd71?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxMnx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 14,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-05"),
        totalSeats: 14,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-05"),
        totalSeats: 14,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Explore the stunning Kaghan Valley with its alpine lakes, lush forests, and majestic mountains. Perfect for families and adventure seekers alike.",
    badges: ["Family Friendly"],
    included: [
      "Hotel accommodation",
      "Breakfast and dinner",
      "Transportation",
      "Guide",
    ],
    excluded: ["Lunch", "Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Drive to Kaghan",
        description: "Scenic drive from Islamabad to Kaghan Valley.",
      },
      {
        day: "Day 2",
        title: "Lake Saif-ul-Malook",
        description: "Visit the enchanting Lake Saif-ul-Malook.",
      },
      {
        day: "Day 3",
        title: "Shogran & Siri Paye",
        description: "Drive to Shogran and hike to Siri Paye meadow.",
      },
      {
        day: "Day 4",
        title: "Ansoo Lake Trek",
        description: "Trek to the tear-shaped Ansoo Lake.",
      },
      {
        day: "Day 5",
        title: "Return",
        description: "Drive back to Islamabad.",
      },
    ],
  },
  {
    title: "Neelum Valley Journey",
    destination: "Neelum",
    region: "Khyber Pakhtunkhwa",
    price: 27000,
    duration: "4 Days",
    coverImage:
      "https://images.unsplash.com/photo-1630504263475-f631513b38c3?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxM3x8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 12,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-04"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-04"),
        totalSeats: 12,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Journey through the beautiful Neelum Valley in Azad Kashmir with riverside camping, Keran village, and the stunning Kel and Arang Kel areas.",
    badges: ["Scenic"],
    included: ["Transport", "Camping gear", "Meals", "Guide"],
    excluded: ["Personal expenses", "Boating"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Muzaffarabad",
        description: "Drive to Muzaffarabad, continue to Keran village.",
      },
      {
        day: "Day 2",
        title: "Keran & Sharda",
        description: "Explore Keran, visit Sharda University ruins.",
      },
      {
        day: "Day 3",
        title: "Kel & Arang Kel",
        description: "Trek to Arang Kel, the paradise of Neelum Valley.",
      },
      {
        day: "Day 4",
        title: "Return",
        description: "Drive back to Islamabad.",
      },
    ],
  },
  {
    title: "Khunjerab Pass Expedition",
    destination: "Khunjerab",
    region: "Gilgit-Baltistan",
    price: 60000,
    duration: "10 Days",
    coverImage:
      "https://images.unsplash.com/photo-1630504248696-443698bfe52b?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxNHx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 8,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-10"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-10"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "A complete Karakoram Highway experience ending at the China-Pakistan border. Visit all major attractions along the legendary KKH including the Khunjerab Pass at 4,693 meters.",
    badges: ["Epic", "Road Trip"],
    included: [
      "Transport (4x4)",
      "All accommodation",
      "All meals",
      "Guide",
      "Permits",
    ],
    excluded: ["Personal expenses", "Insurance"],
    itinerary: [
      {
        day: "Day 1",
        title: "Islamabad to Besham",
        description: "Start of KKH journey, overnight in Besham.",
      },
      {
        day: "Day 2",
        title: "Besham to Gilgit",
        description: "Continue KKH, arrive in Gilgit.",
      },
      {
        day: "Day 3",
        title: "Gilgit to Hunza",
        description: "Drive to Hunza, visit Karimabad.",
      },
      {
        day: "Day 4",
        title: "Hunza Exploration",
        description: "Explore Hunza Valley, forts, and Eagles Nest.",
      },
      {
        day: "Day 5",
        title: "Hunza to Sost",
        description: "Drive to Sost, the last town before the border.",
      },
      {
        day: "Day 6",
        title: "Khunjerab Pass",
        description: "Visit the China-Pakistan border at Khunjerab Pass.",
      },
      {
        day: "Day 7",
        title: "Return to Hunza",
        description: "Drive back to Hunza.",
      },
      {
        day: "Day 8",
        title: "Hunza to Gilgit",
        description: "Return to Gilgit.",
      },
      {
        day: "Day 9",
        title: "Gilgit to Besham",
        description: "Drive back along KKH.",
      },
      {
        day: "Day 10",
        title: "Besham to Islamabad",
        description: "Complete the journey, arrive in Islamabad.",
      },
    ],
  },
  {
    title: "Malam Jabba Ski Trip",
    destination: "Malam Jabba",
    region: "Khyber Pakhtunkhwa",
    price: 35000,
    duration: "3 Days",
    coverImage:
      "https://images.unsplash.com/photo-1661248350208-74a932bec551?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxNXx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 10,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-03"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-03"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Hit the slopes at Malam Jabba, Pakistan's premier ski resort in Swat Valley. Enjoy skiing, snowboarding, and chairlift rides with stunning mountain views.",
    badges: ["Winter", "Adventure"],
    included: [
      "Hotel",
      "Ski equipment rental",
      "Breakfast",
      "Chairlift passes",
    ],
    excluded: ["Ski lessons", "Lunch and dinner", "Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival",
        description: "Drive to Malam Jabba, check into resort.",
      },
      {
        day: "Day 2",
        title: "Skiing",
        description: "Full day skiing and snow activities.",
      },
      {
        day: "Day 3",
        title: "Departure",
        description: "Morning skiing, return to Islamabad.",
      },
    ],
  },
  {
    title: "Astore Valley Trek",
    destination: "Astore",
    region: "Gilgit-Baltistan",
    price: 34000,
    duration: "6 Days",
    coverImage:
      "https://images.unsplash.com/photo-1683548632549-8fa44ce4f10e?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxNnx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 8,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-06"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-06"),
        totalSeats: 8,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Trek through the pristine Astore Valley with ancient forests, alpine lakes, and views of Nanga Parbat. A paradise for trekkers seeking solitude and natural beauty.",
    badges: ["Trekking"],
    included: ["Guide", "Camping equipment", "All meals", "Porters"],
    excluded: ["Personal trekking gear", "Insurance"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Astore",
        description: "Drive from Islamabad to Astore.",
      },
      {
        day: "Day 2",
        title: "Rama Lake Trek",
        description: "Trek to Rama Lake.",
      },
      {
        day: "Day 3",
        title: "Gorikot & Dashkin",
        description: "Explore Gorikot village and Dashkin Lake.",
      },
      {
        day: "Day 4",
        title: "Chilam Valley",
        description: "Trek through Chilam Valley.",
      },
      {
        day: "Day 5",
        title: "Return to Astore",
        description: "Descend back to Astore.",
      },
      {
        day: "Day 6",
        title: "Return",
        description: "Drive back to Islamabad.",
      },
    ],
  },
  {
    title: "Murree Hills Escape",
    destination: "Murree",
    region: "Khyber Pakhtunkhwa",
    price: 15000,
    duration: "2 Days",
    coverImage:
      "https://images.unsplash.com/photo-1663220388130-47e3937ecdee?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxN3x8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 20,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-02"),
        totalSeats: 20,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-02"),
        totalSeats: 20,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "A quick weekend escape to the pine-clad hills of Murree. Enjoy Mall Road, Kashmir Point, and breathtaking views of the Himalayan foothills.",
    badges: ["Weekend Trip", "Budget Friendly"],
    included: ["Hotel stay", "Breakfast", "Transportation"],
    excluded: ["Lunch and dinner", "Personal expenses", "Chairlift"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Murree",
        description: "Drive to Murree, evening walk on Mall Road.",
      },
      {
        day: "Day 2",
        title: "Kashmir Point & Pindi Point",
        description: "Visit viewpoints, return to Islamabad.",
      },
    ],
  },
  {
    title: "Naltar Valley Photography Tour",
    destination: "Naltar",
    region: "Gilgit-Baltistan",
    price: 48000,
    duration: "5 Days",
    coverImage:
      "https://images.unsplash.com/photo-1663220388900-5c3291ad3511?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxOHx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 6,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-05"),
        totalSeats: 6,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-05"),
        totalSeats: 6,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "A specialized photography tour of the colorful Naltar Valley with its three turquoise lakes, pine forests, and dramatic mountain scenery. Perfect for photographers of all levels.",
    badges: ["Photography", "Small Group"],
    included: [
      "Transport",
      "Accommodation",
      "All meals",
      "Professional photography guide",
    ],
    excluded: ["Camera equipment", "Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Arrival in Gilgit",
        description: "Fly to Gilgit, drive to Naltar Valley.",
      },
      {
        day: "Day 2",
        title: "Naltar Lakes",
        description: "Photography at the three colorful Naltar Lakes.",
      },
      {
        day: "Day 3",
        title: "Naltar Wildlife",
        description: "Wildlife and landscape photography.",
      },
      {
        day: "Day 4",
        title: "Local Villages",
        description: "Photography of local villages and people.",
      },
      {
        day: "Day 5",
        title: "Return",
        description: "Drive to Gilgit, fly back.",
      },
    ],
  },
  {
    title: "Thandiani Ridge Trek",
    destination: "Thandiani",
    region: "Khyber Pakhtunkhwa",
    price: 12000,
    duration: "2 Days",
    coverImage:
      "https://images.unsplash.com/photo-1683549208084-8a49be9408ec?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwxOXx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 15,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-02"),
        totalSeats: 15,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-02"),
        totalSeats: 15,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "A short and refreshing trek to the Thandiani ridge near Abbottabad. Enjoy cool pine forests, panoramic views of the Kashmir mountains, and a peaceful overnight camp.",
    badges: ["Budget Friendly", "Quick Trip"],
    included: ["Transport", "Guide", "Camping equipment", "Meals"],
    excluded: ["Personal expenses"],
    itinerary: [
      {
        day: "Day 1",
        title: "Trek to Ridge",
        description: "Drive to Abbottabad, trek to Thandiani ridge, camp.",
      },
      {
        day: "Day 2",
        title: "Return",
        description: "Morning exploration, descend and return.",
      },
    ],
  },
  {
    title: "Ratti Gali Lake Expedition",
    destination: "Ratti Gali",
    region: "Khyber Pakhtunkhwa",
    price: 22000,
    duration: "3 Days",
    coverImage:
      "https://images.unsplash.com/photo-1663134695525-7c05259d3b74?ixid=M3w4MjcwNjd8MHwxfHNlYXJjaHwyMHx8bm9ydGhlcm4lMjBhcmVhc3xlbnwwfHx8fDE3ODUzMjkzMTN8MA&ixlib=rb-4.1.0&fit=max&q=80",
    maxGroupSize: 10,
    batches: [
      {
        startDate: new Date("2026-08-01"),
        endDate: new Date("2026-08-03"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
      {
        startDate: new Date("2026-09-01"),
        endDate: new Date("2026-09-03"),
        totalSeats: 10,
        pickupLocations: [
          { city: "Islamabad", time: "06:00", locationName: "Main Office" },
          { city: "Lahore", time: "04:00", locationName: "Liberty Chowk" },
        ],
      },
    ],
    status: "active",
    description:
      "Trek to the stunning Ratti Gali Lake in Neelum Valley, a turquoise alpine lake surrounded by snow-capped peaks. One of the most beautiful lakes in Pakistan.",
    badges: ["Trekking", "Scenic"],
    included: ["Transport", "Camping gear", "Guide", "Meals"],
    excluded: ["Personal expenses", "Pony rental"],
    itinerary: [
      {
        day: "Day 1",
        title: "Dowarian Base Camp",
        description: "Drive to Dowarian village, base camp setup.",
      },
      {
        day: "Day 2",
        title: "Ratti Gali Lake",
        description: "Trek to Ratti Gali Lake, camp by the lake.",
      },
      {
        day: "Day 3",
        title: "Return",
        description: "Descend to Dowarian, drive back.",
      },
    ],
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    await Tour.deleteMany({});
    console.log("Cleared existing tours");

    const created = await Tour.create(tours);
    console.log(`Seeded ${created.length} tours`);

    await mongoose.disconnect();
    console.log("Done");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
