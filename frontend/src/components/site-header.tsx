"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, User, LogOut, Menu, X, Loader2, Heart, CalendarCheck } from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";

interface SiteHeaderProps {
  variant?: "fixed" | "sticky";
}

export default function SiteHeader({ variant = "fixed" }: SiteHeaderProps) {
  const { user, loading: authLoading, logout } = useAuth();
  const { settings } = useSettings();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener("click", handler);
    }
    return () => document.removeEventListener("click", handler);
  }, [isMenuOpen]);

  const handleLogout = () => setShowLogoutModal(true);
  const cancelLogout = () => setShowLogoutModal(false);

  const confirmLogout = async () => {
    setLoggingOut(true);
    await logout();
    setShowLogoutModal(false);
    setLoggingOut(false);
    router.push("/");
  };

  const headerClass = variant === "fixed"
    ? "mt-3 fixed top-0 left-0 w-full z-50 px-6 md:px-10 py-4"
    : "sticky top-0 w-full z-50 px-6 md:px-10 py-4 border-b border-glass";

  return (
    <header className={`${headerClass} flex items-center justify-between transition-all duration-300`}>
      <Link
        href="/"
        className="flex items-center gap-2 cursor-pointer relative z-50"
      >
        {settings.logo ? (
          <Image
            src={settings.logo}
            alt={settings.companyName}
            width={32}
            height={32}
            className="w-8 h-8 rounded-lg object-cover"
            priority
          />
        ) : (
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-black shadow-lg shadow-amber-500/20">
            <Compass size={16} />
          </div>
        )}
        <span className="text-xl font-bold tracking-wider text-foreground">
          {settings.companyName}
        </span>
      </Link>

      <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-widest text-secondary uppercase glass py-4 px-7 rounded-full absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
        <Link href="/" className="hover:text-foreground transition-colors pb-1">Home</Link>
        <Link href="/#destinations" className="hover:text-foreground transition-colors pb-1">Tours</Link>
        <Link href="/#memories" className="hover:text-foreground transition-colors pb-1">Memories</Link>
        <Link href="/#reviews" className="hover:text-foreground transition-colors pb-1">Reviews</Link>
        <Link href="/#contact" className="hover:text-foreground transition-colors pb-1">Contact</Link>
      </nav>

      <div className="hidden md:flex items-center gap-3 relative z-50">
        <ThemeToggle />
        {authLoading ? null : user ? (
          <>
            {user.role === "admin" ? (
              <Link href="/admin">
                <button className="glass border-glass text-foreground text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer">
                  <User size={14} />
                  Admin Panel
                </button>
              </Link>
            ) : (
              <span className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs text-foreground border-glass bg-glass">
                <User size={14} />
                {user.name.split(" ")[0]}
              </span>
            )}
            <Link href="/saved">
              <button className="glass border-glass text-foreground text-xs font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer">
                <Heart size={12} className="text-red-400" />
                Saved
              </button>
            </Link>
            <Link href="/my-bookings">
              <button className="glass border-glass text-foreground text-xs font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer">
                <CalendarCheck size={12} />
                My Bookings
              </button>
            </Link>
            <button onClick={handleLogout} className="text-muted hover:text-foreground transition-colors cursor-pointer">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <Link href="/login">
              <button className="text-secondary hover:text-foreground text-xs font-medium tracking-widest uppercase transition-colors cursor-pointer">
                Sign In
              </button>
            </Link>
            <Link href="/register">
              <button className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-5 py-2 rounded-xl transition-all shadow-lg shadow-amber-500/20 cursor-pointer">
                Register
              </button>
            </Link>
          </>
        )}
      </div>

      <div className="md:hidden flex items-center gap-2 relative z-50">
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-foreground text-xl p-2 focus:outline-none hover:text-amber-500 transition-colors cursor-pointer">
          {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav
        ref={menuRef}
        className={`absolute top-full left-4 right-4 mt-2 bg-black/90 dark:bg-gray-900/95 backdrop-blur-lg rounded-2xl p-6 flex flex-col gap-4 text-sm font-medium tracking-widest text-white/90 uppercase shadow-2xl transition-all duration-300 md:hidden ${
          isMenuOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        <Link href="/" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Home</Link>
        <Link href="/#destinations" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Tours</Link>
        <Link href="/#memories" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Memories</Link>
        <Link href="/#reviews" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Reviews</Link>
        <Link href="/#contact" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Contact</Link>
        <div className="flex items-center gap-3 px-4 py-2">
          <span className="text-xs text-white/50 tracking-widest uppercase">Theme</span>
          <ThemeToggle />
        </div>
        <hr className="border-white/10 my-2" />
        {authLoading ? null : user ? (
          <>
            {user.role === "admin" && (
              <Link href="/admin" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Admin Panel</Link>
            )}
            <Link href="/saved" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2 hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"><Heart size={14} className="text-red-400" /> Saved Tours</Link>
            <Link href="/my-bookings" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-2 hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"><CalendarCheck size={14} /> My Bookings</Link>
            <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all text-left">Sign Out</button>
          </>
        ) : (
          <>
            <Link href="/login" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Sign In</Link>
            <Link href="/register" onClick={() => setIsMenuOpen(false)} className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all">Register</Link>
          </>
        )}
      </nav>

      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          >
            <button onClick={cancelLogout} className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl cursor-pointer" />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative z-10 w-full max-w-sm bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-2xl space-y-4 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto">
                <LogOut size={22} className="text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Sign Out</h3>
                <p className="text-sm text-slate-400 mt-1">Are you sure you want to sign out?</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={cancelLogout}
                  disabled={loggingOut}
                  className="flex-1 py-2.5 rounded-xl border border-white/10 text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLogout}
                  disabled={loggingOut}
                  className="flex-1 py-2.5 rounded-xl bg-red-500/80 hover:bg-red-500 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
                >
                  {loggingOut ? <Loader2 size={14} className="animate-spin" /> : null}
                  {loggingOut ? "Signing Out..." : "Sign Out"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
