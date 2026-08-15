"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Globe,
  Images,
  Share2,
  Wallet,
  Star,
  FolderKanban,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef, useCallback, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";
import GlassButton from "@/components/ui/glass-button";

const topLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/social-posts", label: "Social Ads", icon: Share2 },
];

const manageLinks = [
  { href: "/admin/tours", label: "Tours", icon: MapPin },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/expenses", label: "Expenses", icon: Wallet },
  { href: "/admin/carousels", label: "Carousels", icon: Images },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
];

const bottomLinks = [
  { href: "/", label: "Site View", icon: Globe },
];

export default function AdminSidebar({
  collapsed,
  onCollapse,
}: {
  collapsed: boolean;
  onCollapse: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { settings } = useSettings();
  const [manageOpen, setManageOpen] = useState(true);
  const dragStartX = useRef(0);
  const isDragging = useRef(false);

  const isManageActive = manageLinks.some((l) => pathname === l.href);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    isDragging.current = true;
    dragStartX.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - dragStartX.current;
      if (collapsed && dx > 30) {
        onCollapse(false);
        isDragging.current = false;
      } else if (!collapsed && dx < -30) {
        onCollapse(true);
        isDragging.current = false;
      }
    },
    [collapsed, onCollapse],
  );

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 bottom-0 z-40 flex flex-col transition-all duration-300",
        "glass-dark border-r border-glass",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-primary/20 transition-colors z-30 touch-none"
      />

      <div className="relative flex items-center h-16 px-4 border-b border-glass">
        <Link
          href="/"
          className={cn(
            "font-bold text-gradient",
            collapsed ? "text-sm" : "text-xl",
          )}
        >
          {collapsed
            ? settings.companyName?.slice(0, 2).toUpperCase() || "TP"
            : settings.companyName || "Travel Pakistan"}
        </Link>

        <button
          onClick={() => onCollapse(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full glass backdrop-blur-xl border border-indigo-400/40 bg-indigo-500/10 flex items-center justify-center text-indigo-300 hover:text-indigo-200 hover:bg-indigo-500/20 hover:border-indigo-400/60 transition-all shadow-lg shadow-indigo-500/20 cursor-pointer z-50"
        >
          <motion.div
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
          >
            <ChevronLeft size={13} />
          </motion.div>
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {topLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center my-2 gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                  active
                    ? "bg-primary/20 text-primary border border-primary/20"
                    : "text-secondary hover:text-primary hover:bg-glass-light",
                )}
              >
                <link.icon size={18} className="shrink-0" />
                {!collapsed && <span>{link.label}</span>}
              </motion.div>
            </Link>
          );
        })}

        <div>
          <button
            onClick={() => setManageOpen(!manageOpen)}
            className={cn(
              "flex items-center w-full gap-3 px-3 py-2.5 rounded-xl text-sm transition-all my-2",
              "text-secondary hover:text-primary hover:bg-glass-light cursor-pointer",
              isManageActive && !collapsed && "text-primary",
            )}
          >
            <FolderKanban size={18} className="shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 text-left text-xs font-semibold uppercase tracking-wider">Manage</span>
                {manageOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </>
            )}
          </button>
          {(!collapsed || manageOpen) && (
            <motion.div
              initial={false}
              animate={{ height: manageOpen ? "auto" : 0, opacity: manageOpen ? 1 : 0 }}
              className={cn("overflow-hidden", collapsed ? "hidden" : "")}
            >
              <div className={cn("space-y-0.5 ml-2 pl-3 border-l border-glass/50", collapsed && "ml-0 pl-0 border-0")}>
                {manageLinks.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link key={link.href} href={link.href}>
                      <motion.div
                        whileHover={{ x: 2 }}
                        className={cn(
                          "flex items-center my-1.5 gap-3 px-3 py-2 rounded-lg text-sm transition-all",
                          active
                            ? "bg-primary/15 text-primary"
                            : "text-secondary hover:text-primary hover:bg-glass-light",
                        )}
                      >
                        <link.icon size={16} className="shrink-0" />
                        {!collapsed && <span>{link.label}</span>}
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {bottomLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  "flex items-center my-2 gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                  active
                    ? "bg-primary/20 text-primary border border-primary/20"
                    : "text-secondary hover:text-primary hover:bg-glass-light",
                )}
              >
                <link.icon size={18} className="shrink-0" />
                {!collapsed && <span>{link.label}</span>}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-glass space-y-1">
        <Link href="/admin/settings">
          <GlassButton variant="ghost" className="w-full justify-center !px-3 !py-2.5">
            <Settings size={18} />
            {!collapsed && <span>Settings</span>}
          </GlassButton>
        </Link>
        <GlassButton variant="ghost" onClick={handleLogout} className="w-full justify-center !px-3 !py-2.5">
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </GlassButton>
      </div>
    </aside>
  );
}
