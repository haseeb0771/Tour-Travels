export interface Tour {
  id: string;
  title: string;
  destination: string;
  region: string;
  duration: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  images: string[];
  badges: string[];
  description: string;
  itinerary: { day: string; title: string; description: string }[];
  included: string[];
  excluded: string[];
  maxGuests: number;
  batches: Batch[];
}

export interface Batch {
  _id: string;
  startDate: string;
  endDate: string;
  totalSeats: number;
  bookedSeats: number;
  pickupLocations: PickupLocation[];
  status: string;
}

export interface PickupLocation {
  city: string;
  time: string;
  locationName: string;
}

export interface Booking {
  id: string;
  tourId: string;
  tourName: string;
  customer: string;
  email: string;
  phone: string;
  guests: number;
  totalPrice: number;
  date: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  joinedAt: string;
  bookings: number;
}

export interface DashboardStats {
  totalBookings: number;
  revenue: number;
  activeTours: number;
  totalUsers: number;
  revenueChange: number;
  bookingsChange: number;
  toursChange: number;
  usersChange: number;
}
