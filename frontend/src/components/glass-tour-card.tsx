"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Star, Clock, MapPin, Users, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import GlassBadge from "./ui/glass-badge";
import GlassButton from "./ui/glass-button";
import type { Tour } from "@/types";

interface GlassTourCardProps {
  tour: Tour;
  index?: number;
  isWishlisted?: boolean;
  onToggleWishlist?: (tourId: string) => void;
}

export default function GlassTourCard({ tour, index = 0, isWishlisted, onToggleWishlist }: GlassTourCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link href={`/tours/${tour.id}`} className="block group">
        <div
          className={cn(
            "relative rounded-2xl overflow-hidden transition-all duration-500",
            "glass hover:glow-primary"
          )}
        >
          <div className="relative h-56 overflow-hidden">
            <Image
              src={tour.image}
              alt={tour.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              {tour.badges.map((badge) => (
                <GlassBadge key={badge} variant="default" size="sm">
                  {badge}
                </GlassBadge>
              ))}
            </div>
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <GlassBadge variant="info" size="sm">
                <Star size={10} className="fill-amber-400 text-amber-400" />
                {tour.rating}
              </GlassBadge>
              {onToggleWishlist && (
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleWishlist(tour.id); }}
                  className="w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
                >
                  <Heart
                    size={14}
                    className={isWishlisted ? "fill-red-500 text-red-500" : "text-white/80"}
                  />
                </button>
              )}
            </div>
          </div>
          <div className="p-5 space-y-3">
            <h3 className="text-lg font-semibold text-primary group-hover:text-indigo-300 transition-colors">
              {tour.title}
            </h3>
            <div className="flex items-center gap-4 text-xs text-secondary">
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                {tour.destination.split(",")[0]}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {tour.duration}
              </span>
              <span className="flex items-center gap-1">
                <Users size={12} />
                {tour.maxGuests}
              </span>
            </div>
            <p className="text-sm text-secondary line-clamp-2">{tour.description}</p>
            <div className="flex items-center justify-between pt-2 border-t border-glass">
              <div>
                <span className="text-2xl font-bold text-gradient">
                  PKR {tour.price.toLocaleString()}
                </span>
                <span className="text-xs text-muted ml-1">/person</span>
              </div>
              <GlassButton size="sm" variant="primary">
                Book Now
              </GlassButton>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
