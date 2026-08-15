const dotenv = require("dotenv");
dotenv.config({ path: "./.env" });

const mongoose = require("mongoose");
const Carousel = require("./src/models/Carousel");

const carousels = [
  {
    title: "Skardu Valley",
    image:
      "https://images.unsplash.com/photo-1586350977771-b3b0abd50c77?w=1200",
    subtitle: "Paradise on Earth",
    description:
      "Crystal clear lakes, majestic peaks, and the legendary Deosai Plains await you.",
    rating: 4.8,
    location: "Gilgit-Baltistan",
    order: 0,
    status: "active",
  },
  {
    title: "Swat Valley",
    image:
      "https://images.unsplash.com/photo-1595597679011-1e3e0c80d987?w=1200",
    subtitle: "Switzerland of the East",
    description:
      "Lush green meadows, snow-capped peaks, and ancient Buddhist heritage.",
    rating: 4.7,
    location: "Khyber Pakhtunkhwa",
    order: 1,
    status: "active",
  },
  {
    title: "Naran & Kaghan",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200",
    subtitle: "Nature's Masterpiece",
    description:
      "Serene lakes, pine forests, and the breathtaking Saif-ul-Malook Lake.",
    rating: 4.6,
    location: "Khyber Pakhtunkhwa",
    order: 2,
    status: "active",
  },
  {
    title: "Kumrat Valley",
    image:
      "https://images.unsplash.com/photo-1596178060671-7a80dc8056fc?w=1200",
    subtitle: "Hidden Gem of Pakistan",
    description:
      "Dense pine forests, gushing rivers, and panoramic Hindu Kush views.",
    rating: 4.9,
    location: "Khyber Pakhtunkhwa",
    order: 3,
    status: "active",
  },
  {
    title: "Hunza Valley",
    image:
      "https://images.unsplash.com/photo-1596178060671-7a80dc8056fc?w=1200",
    subtitle: "The Roof of the World",
    description:
      "Ancient forts, terraced fields, and breathtaking views of Rakaposhi and Ultar peaks.",
    rating: 4.9,
    location: "Gilgit-Baltistan",
    order: 4,
    status: "active",
  },
  {
    title: "Fairy Meadows",
    image:
      "https://images.unsplash.com/photo-1586350977771-b3b0abd50c77?w=1200",
    subtitle: "Heavenly Meadows",
    description:
      "A lush green plateau at the base of Nanga Parbat, the ninth highest mountain in the world.",
    rating: 4.8,
    location: "Gilgit-Baltistan",
    order: 5,
    status: "active",
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    await Carousel.deleteMany({});
    console.log("Cleared existing carousels");

    const created = await Carousel.insertMany(carousels);
    console.log(`Seeded ${created.length} carousels`);

    await mongoose.disconnect();
    console.log("Done");
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
};

seed();
