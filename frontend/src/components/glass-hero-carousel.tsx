"use client";

import { useState, useEffect, useCallback } from "react";
import { ArrowRight, Star, MapPin } from "lucide-react";
import api from "@/lib/api";

interface CarouselSlide {
  _id: string;
  title: string;
  image: string;
  subtitle: string;
  description: string;
  rating: number;
  location: string;
  link: string;
  order: number;
  status: string;
}

export default function GlassHeroCarousel({ onExplore }: { onExplore?: () => void }) {
  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [fadeState, setFadeState] = useState({ opacity: "opacity-100", transform: "translate-y-0" });

  useEffect(() => {
    api
      .get<{ success: boolean; carousels: CarouselSlide[] }>("/carousels", {
        status: "active",
      })
      .then((data) => setSlides(data.carousels))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFadeState({ opacity: "opacity-0", transform: "translate-y-[10px]" });
    const timer = setTimeout(() => {
      setFadeState({ opacity: "opacity-100", transform: "translate-y-0" });
    }, 300);
    return () => clearTimeout(timer);
  }, [current]);

  const next = useCallback(() => {
    if (slides.length === 0) return;
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  if (loading || slides.length === 0) {
    return (
      <section className="relative h-screen w-full bg-[#05070c] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
      </section>
    );
  }

  const slide = slides[current];

  return (
    <section className="relative h-screen w-full text-white bg-[#05070c] overflow-hidden select-none">
      {/* BACKGROUND: sliding image track */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/80 z-10"></div>
        <div
          className="flex w-[400%] h-full transition-transform duration-[1200ms] ease-[cubic-bezier(0.645,0.045,0.355,1)] will-change-transform"
          style={{ transform: `translateX(-${current * 25}%) translateZ(0)` }}
        >
          {slides.map((s) => (
            <div
              key={s._id}
              className="w-1/4 h-full bg-cover bg-center flex-shrink-0 will-change-transform"
              style={{ backgroundImage: `url('${s.image}')` }}
            />
          ))}
        </div>
      </div>

      {/* CENTRAL: timeline + text + cards content */}
      <div className="relative z-20 flex flex-col justify-between h-full p-6 md:p-10 pt-28 md:pt-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto w-full">
          {/* LEFT SECTION: TIMELINE + TEXT */}
          <div className="lg:col-span-5 flex gap-6 md:gap-10 items-center pt-12 md:pt-0">
            <div className="flex flex-col items-center gap-4 h-48 justify-between relative shrink-0">
              <div className="w-[1px] h-full bg-white/20 absolute top-0 left-1/2 -translate-x-1/2 z-0"></div>
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrent(idx)}
                  className={`z-10 flex items-center justify-center font-bold text-[10px] transition-all duration-500 cursor-pointer ${
                    current === idx
                      ? "w-7 h-7 bg-white/20 border border-white/40 rounded-full shadow-lg backdrop-blur-md text-white"
                      : "w-1.5 h-1.5 rounded-full bg-white/40 text-transparent"
                  }`}
                >
                  {current === idx && idx + 1}
                </button>
              ))}
            </div>

            <div className="space-y-5 max-w-lg">
              {slide.subtitle && (
                <p className={`text-amber-400 text-xs md:text-sm font-medium tracking-widest uppercase transition-all duration-300 ${fadeState.opacity} ${fadeState.transform}`}>
                  {slide.subtitle}
                </p>
              )}
              <h1
                className={`text-5xl md:text-7xl font-black tracking-tight text-white uppercase transition-all duration-300 transform ${fadeState.opacity} ${fadeState.transform}`}
              >
                {slide.title}
              </h1>
              {(slide.rating > 0 || slide.location) && (
                <div className={`flex items-center gap-3 transition-all duration-300 ${fadeState.opacity}`}>
                  {slide.rating > 0 && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-400 bg-amber-400/10 px-3 py-1 rounded-full">
                      <Star size={12} className="fill-amber-400" />
                      {slide.rating}
                    </span>
                  )}
                  {slide.location && (
                    <span className="flex items-center gap-1 text-xs font-medium text-gray-300 bg-white/10 px-3 py-1 rounded-full">
                      <MapPin size={12} />
                      {slide.location}
                    </span>
                  )}
                </div>
              )}
              <p
                className={`text-xs md:text-sm text-gray-300/90 leading-relaxed tracking-wide font-light transition-all duration-300 min-h-[64px] ${fadeState.opacity}`}
              >
                {slide.description}
              </p>
              <div className="pt-2">
                <button
                  onClick={onExplore}
                  className="bg-primary hover:bg-primary-dark text-white font-semibold text-xs uppercase px-7 py-3.5 rounded-xl flex items-center gap-3 transition-all tracking-widest shadow-lg shadow-primary/20 group cursor-pointer"
                >
                  Explore <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SECTION: SHIFT TRACK CARDS */}
          <div className="hidden lg:block lg:col-span-7 overflow-hidden py-10 w-full relative px-2">
            <div
              className="flex items-end gap-8 transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{ transform: `translateX(-${current * (224 + 32)}px)` }}
            >
              {slides.map((s, idx) => {
                const isActive = idx === current;
                const isPassed = idx < current;
                const totalSlides = slides.length;
                const cardWidthWithGap = 224 + 32;

                let transformStyle = "none";
                let transitionClass = "transition-all duration-700";

                if (isPassed) {
                  transformStyle = `translateX(${totalSlides * cardWidthWithGap}px)`;
                  transitionClass = "transition-all duration-0 opacity-0";
                }

                return (
                  <div
                    key={s._id}
                    className={`rounded-2xl bg-cover bg-center relative p-5 flex flex-col justify-end border shadow-2xl shrink-0 origin-bottom ${transitionClass} ${
                      isActive
                        ? "w-64 h-80 border-amber-500 opacity-100 z-30"
                        : "w-56 h-72 border-white/10 opacity-60 z-30"
                    }`}
                    style={{
                      backgroundImage: `url('${s.image}')`,
                      transform: transformStyle,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent rounded-2xl"></div>
                    <div className="relative z-10">
                      <p
                        className={`text-xs font-semibold uppercase tracking-widest transition-colors ${
                          isActive ? "text-white" : "text-gray-400"
                        }`}
                      >
                        {s.title}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* FOOTER: progress tracker */}
        <footer className="flex items-center justify-between w-full pt-4 border-t border-white/10 relative z-30">
          <div className="text-[11px] font-bold tracking-widest text-gray-400 uppercase">
            0{current + 1} / 0{slides.length}
          </div>
        </footer>
      </div>
    </section>
  );
}
