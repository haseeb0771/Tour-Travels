"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/admin-sidebar";
import { ToastProvider } from "@/components/ui/glass-toaster";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <div className="min-h-screen">
          <AdminSidebar collapsed={sidebarCollapsed} onCollapse={setSidebarCollapsed} />
          <div
            className={cn(
              "min-h-screen transition-all duration-300",
              sidebarCollapsed ? "pl-16" : "pl-60"
            )}
          >
            <main className="p-6 md:p-8">{children}</main>
          </div>
        </div>
      </ToastProvider>
    </ThemeProvider>
  );
}
