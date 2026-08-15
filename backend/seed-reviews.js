const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const mongoose = require("mongoose");
const Tour = require("./src/models/Tour");
const Review = require("./src/models/Review");

const reviewsData = [
  {
    tourSlug: "skardu-valley-exploration",
    name: "Ahmed Khan",
    location: "Karachi",
    rating: 5,
    text: "An unforgettable experience! The Northern Areas of Pakistan are breathtaking, and the tour was perfectly organized.",
  },
  {
    tourSlug: "hunza-valley-discovery",
    name: "Sarah Ali",
    location: "Lahore",
    rating: 5,
    text: "From the majestic valleys of Hunza to the serene beauty of Skardu, every moment was magical. Highly recommended!",
  },
  {
    tourSlug: "naran-kaghan-adventure",
    name: "Usman Raza",
    location: "Islamabad",
    rating: 4,
    text: "Great value for money. The guides were knowledgeable and the itinerary was well-paced. Will book again.",
  },
  {
    tourSlug: "fairy-meadows-trek",
    name: "Fatima Noor",
    location: "Peshawar",
    rating: 5,
    text: "Travel Pakistan made our family trip absolutely wonderful. The kids loved every bit of it. A truly professional team.",
  },
  {
    tourSlug: "swat-valley-tour",
    name: "Bilal Ahmed",
    location: "Multan",
    rating: 5,
    text: "Swat Valley in autumn is like a painting come to life. The chairlift ride over golden forests was the highlight of our trip!",
  },
  {
    tourSlug: "hunza-valley-discovery",
    name: "Zara Mahmood",
    location: "Rawalpindi",
    rating: 5,
    text: "Eagle's Nest at sunset, Attabad Lake, and the hospitality of the locals — Hunza is a must-visit for every Pakistani.",
  },
  {
    tourSlug: "kumrat-valley-retreat",
    name: "Hassan Nawaz",
    location: "Sialkot",
    rating: 4,
    text: "Kumrat's dense pine forests and flowing rivers are pure magic. Camping there was a dream come true.",
  },
  {
    tourSlug: "deosai-plains-safari",
    name: "Ayesha Rasheed",
    location: "Faisalabad",
    rating: 5,
    text: "Spotting Himalayan brown bears and the endless silence of Deosai — an experience that stays with you forever.",
  },
  {
    tourSlug: "chitral-kalash-festival",
    name: "Omar Farooq",
    location: "Quetta",
    rating: 4,
    text: "The Kalash festival was vibrant and deeply moving. The cultural immersion was unlike anything I have experienced.",
  },
  {
    tourSlug: "skardu-valley-exploration",
    name: "Mariam Tariq",
    location: "Karachi",
    rating: 5,
    text: "Camping by the Indus River under a sky full of stars. Skardu's raw beauty is unmatched anywhere in Pakistan.",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const tours = await Tour.find({}).lean();
    const tourMap = {};
    tours.forEach((t) => { tourMap[t.slug] = t._id; });

    const missing = reviewsData.filter((r) => !tourMap[r.tourSlug]);
    if (missing.length > 0) {
      console.warn("Tours not found for slugs:", missing.map((r) => r.tourSlug).join(", "));
    }

    const reviews = reviewsData
      .filter((r) => tourMap[r.tourSlug])
      .map((r) => ({
        tour: tourMap[r.tourSlug],
        name: r.name,
        location: r.location,
        rating: r.rating,
        text: r.text,
        isActive: true,
      }));

    if (reviews.length === 0) {
      console.log("No reviews to seed — no matching tours found.");
      await mongoose.disconnect();
      return;
    }

    await Review.deleteMany({});
    await Review.insertMany(reviews);
    console.log(`Seeded ${reviews.length} reviews`);

    const stats = await Review.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: "$tour",
          avgRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    for (const s of stats) {
      await Tour.findByIdAndUpdate(s._id, {
        rating: parseFloat(s.avgRating.toFixed(1)),
        reviewCount: s.count,
      });
    }
    console.log(`Updated rating/reviewCount for ${stats.length} tours`);

    await mongoose.disconnect();
    console.log("Done");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
}

seed();
