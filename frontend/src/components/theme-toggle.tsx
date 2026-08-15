"use client";

import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "./theme-provider";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      className="relative w-14 h-7 rounded-full glass border border-glass cursor-pointer flex items-center px-1"
    >
      <motion.div
        animate={{ x: theme === "dark" ? 0 : 28 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="absolute w-5 h-5 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center"
      >
        {theme === "dark" ? (
          <Moon size={12} className="text-primary" />
        ) : (
          <Sun size={12} className="text-amber-300" />
        )}
      </motion.div>
    </motion.button>
  );
}
