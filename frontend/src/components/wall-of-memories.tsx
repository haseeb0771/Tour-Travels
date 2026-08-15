"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Calendar, ExternalLink, Play } from "lucide-react";
import GlassBadge from "@/components/ui/glass-badge";
import GlassButton from "@/components/ui/glass-button";
import { useSettings } from "@/lib/settings-context";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface MemoryItem {
  id: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  location: string;
  tourTitle: string;
  tourId: string;
  tripDate: string;
  travelerName: string;
  caption: string;
}

const memories: MemoryItem[] = [
  {
    id: "mem-1",
    mediaUrl:
      "https://images.unsplash.com/photo-1584562995253-9de7c2a45982?w=600&q=80",
    mediaType: "image",
    location: "Hunza Valley",
    tourTitle: "Hunza Valley Discovery",
    tourId: "hunza-valley-discovery",
    tripDate: "Oct 2025",
    travelerName: "Ali R.",
    caption:
      "The view from Eagle's Nest at sunset was absolutely unreal. Every shade of gold and purple across the valley!",
  },
  {
    id: "mem-2",
    mediaUrl:
      "https://images.unsplash.com/photo-1661668859065-90bde0a13810?w=600&q=80",
    mediaType: "image",
    location: "Swat Valley",
    tourTitle: "Swat Valley Tour",
    tourId: "swat-valley-tour",
    tripDate: "Sep 2025",
    travelerName: "Fatima K.",
    caption:
      "Malam Jabba in autumn is a dream. The chairlift ride over golden forests is unmatched.",
  },
  {
    id: "mem-3",
    mediaUrl:
      "https://images.unsplash.com/photo-1631037684309-903760498a39?w=600&q=80",
    mediaType: "image",
    location: "Naran",
    tourTitle: "Naran Kaghan Adventure",
    tourId: "naran-kaghan-adventure",
    tripDate: "Aug 2025",
    travelerName: "Usman T.",
    caption:
      "Saif-ul-Malook Lake at dawn — the water was like a mirror reflecting the snow peaks.",
  },
  {
    id: "mem-4",
    mediaUrl:
      "https://images.unsplash.com/photo-1658938221509-5ff328504d20?w=600&q=80",
    mediaType: "image",
    location: "Skardu",
    tourTitle: "Skardu Valley Exploration",
    tourId: "skardu-valley-exploration",
    tripDate: "Jul 2025",
    travelerName: "Zara M.",
    caption:
      "Camping by the Indus River under a sky full of stars. Skardu stole my heart.",
  },
  {
    id: "mem-5",
    mediaUrl:
      "https://images.unsplash.com/photo-1626254029056-0ad698f429ad?w=600&q=80",
    mediaType: "image",
    location: "Fairy Meadows",
    tourTitle: "Fairy Meadows Trek",
    tourId: "fairy-meadows-trek",
    tripDate: "Jun 2025",
    travelerName: "Bilal A.",
    caption:
      "Standing at the base of Nanga Parbat — nothing prepares you for that scale of beauty.",
  },
  {
    id: "mem-6",
    mediaUrl:
      "https://images.unsplash.com/photo-1661668859065-90bde0a13810?w=600&q=80",
    mediaType: "image",
    location: "Kumrat Valley",
    tourTitle: "Kumrat Valley Retreat",
    tourId: "kumrat-valley-retreat",
    tripDate: "May 2025",
    travelerName: "Sana J.",
    caption:
      "The dense pine forests of Kumrat feel like stepping into a fairytale. Pure magic.",
  },
  {
    id: "mem-7",
    mediaUrl:
      "https://images.unsplash.com/photo-1634633989623-69c2398928de?w=600&q=80",
    mediaType: "image",
    location: "Deosai Plains",
    tourTitle: "Deosai Plains Safari",
    tourId: "deosai-plains-safari",
    tripDate: "Jul 2025",
    travelerName: "Hassan N.",
    caption:
      "Spotting Himalayan brown bears in their natural habitat was a once-in-a-lifetime experience!",
  },
  {
    id: "mem-8",
    mediaUrl:
      "https://images.unsplash.com/photo-1662297115734-12fdd59b383b?w=600&q=80",
    mediaType: "image",
    location: "Chitral",
    tourTitle: "Chitral Kalash Festival",
    tourId: "chitral-kalash-festival",
    tripDate: "Apr 2025",
    travelerName: "Ayesha R.",
    caption:
      "The Kalash festival was vibrant, welcoming, and deeply moving. Everyone should experience this.",
  },
  {
    id: "mem-8",
    mediaUrl:
      "https://images.unsplash.com/photo-1661668859065-90bde0a13810?w=600&q=80",
    mediaType: "image",
    location: "Chitral",
    tourTitle: "Chitral Kalash Festival",
    tourId: "chitral-kalash-festival",
    tripDate: "Apr 2025",
    travelerName: "Ayesha R.",
    caption:
      "The Kalash festival was vibrant, welcoming, and deeply moving. Everyone should experience this.",
  },
];

const marqueeMemories = [...memories, ...memories, ...memories];

export default function WallOfMemories() {
  const { settings } = useSettings();
  const [selected, setSelected] = useState<MemoryItem | null>(null);
  const [marqueeOffset, setMarqueeOffset] = useState(0);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const animFrame = useRef<number>(0);
  const lastTime = useRef<number>(0);

  useEffect(() => {
    const speed = 0.15;
    const step = (timestamp: number) => {
      if (!lastTime.current) lastTime.current = timestamp;
      const delta = timestamp - lastTime.current;
      lastTime.current = timestamp;
      setMarqueeOffset((prev) => {
        const next = prev + speed * delta;
        const reset = memories.length * 200 + 16 * (memories.length - 1);
        return next >= reset ? 0 : next;
      });
      animFrame.current = requestAnimationFrame(step);
    };
    animFrame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animFrame.current);
  }, []);

  const gridMemories = memories.slice(0, 8);

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".scroll-container");
    if (!el) return;
    if (selected) {
      el.style.overflow = "hidden";
    } else {
      el.style.overflow = "";
    }
    return () => {
      el.style.overflow = "";
    };
  }, [selected]);

  const socialLinks: { platform: string; label: string }[] = [];
  if (settings.instagram)
    socialLinks.push({ platform: "instagram", label: "Instagram" });
  if (settings.facebook)
    socialLinks.push({ platform: "facebook", label: "Facebook" });
  if (settings.tiktok)
    socialLinks.push({ platform: "tiktok", label: "TikTok" });

  return (
    <div id="memories" className="snap-start shrink-0">
      <section className="relative overflow-hidden bg-gradient-to-b from-transparent via-slate-900/20 to-slate-900/40 py-20 md:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 mb-12 text-center space-y-3">
          <GlassBadge variant="info" size="md">
            Wall of Memories
          </GlassBadge>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Real Memories Created By Our Travelers
          </h2>
          <p className="text-secondary max-w-xl mx-auto text-sm md:text-base">
            Live moments captured on our recent trips across Pakistan
          </p>
        </div>

        <div className="relative mb-10 overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-16 md:w-32 bg-gradient-to-r from-[var(--bg-body)] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-16 md:w-32 bg-gradient-to-l from-[var(--bg-body)] to-transparent z-10 pointer-events-none" />

          <div
            ref={marqueeRef}
            className="flex gap-4 will-change-transform"
            style={{ transform: `translateX(-${marqueeOffset}px)` }}
          >
            {marqueeMemories.map((mem, i) => (
              <button
                key={`${mem.id}-${i}`}
                onClick={() => setSelected(mem)}
                className="relative group shrink-0 w-48 h-56 md:w-56 md:h-64 rounded-2xl overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 transition-transform duration-300 hover:scale-[1.02] cursor-pointer text-left"
              >
                <img
                  src={mem.mediaUrl}
                  alt={mem.location}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {mem.mediaType === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                      <Play
                        size={20}
                        className="text-white fill-white ml-0.5"
                      />
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <p className="text-white text-xs font-semibold truncate">
                    {mem.location}
                  </p>
                  <p className="text-white/60 text-[10px]">{mem.tripDate}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {gridMemories.map((mem, i) => (
              <motion.button
                key={mem.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelected(mem)}
                className={cn(
                  "relative group rounded-2xl overflow-hidden bg-white/5 backdrop-blur-md border border-white/10 cursor-pointer text-left",
                  i === 0
                    ? "row-span-2 col-span-2 min-h-[300px]"
                    : "aspect-square",
                )}
              >
                <img
                  src={mem.mediaUrl}
                  alt={mem.location}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {mem.mediaType === "video" && (
                  <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                    <Play size={14} className="text-white fill-white ml-0.5" />
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="flex items-center gap-1.5 text-white/70 text-[10px] mb-1">
                    <MapPin size={10} />
                    <span>{mem.location}</span>
                    <span className="mx-1">&middot;</span>
                    <Calendar size={10} />
                    <span>{mem.tripDate}</span>
                  </div>
                  <p className="text-white text-xs font-semibold truncate">
                    {mem.travelerName}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          >
            <motion.button
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative z-10 w-full max-w-2xl bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="relative w-full aspect-[16/10]">
                <img
                  src={selected.mediaUrl}
                  alt={selected.location}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 flex items-center gap-2">
                  <span className="text-[10px] font-medium bg-black/40 backdrop-blur px-2.5 py-1 rounded-full text-white/90 flex items-center gap-1 border border-white/10">
                    <MapPin size={10} /> {selected.location}
                  </span>
                  <span className="text-[10px] font-medium bg-black/40 backdrop-blur px-2.5 py-1 rounded-full text-white/90 flex items-center gap-1 border border-white/10">
                    <Calendar size={10} /> {selected.tripDate}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <p className="text-sm text-slate-400 mb-1">
                    {selected.travelerName}
                  </p>
                  <p className="text-slate-200 leading-relaxed italic">
                    &ldquo;{selected.caption}&rdquo;
                  </p>
                </div>
                <Link
                  href={`/tours/${selected.tourId}`}
                  onClick={() => setSelected(null)}
                >
                  <GlassButton variant="primary" className="w-full">
                    <ExternalLink size={16} />
                    Book Similar Tour
                  </GlassButton>
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
