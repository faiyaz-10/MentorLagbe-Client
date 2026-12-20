"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <button className="icon-button" aria-label="Toggle theme"><Sun size={17} /></button>;
  const dark = resolvedTheme === "dark";
  return (
    <button className="icon-button" onClick={() => setTheme(dark ? "light" : "dark")} aria-label="Toggle theme" title={dark ? "Switch to light mode" : "Switch to dark mode"}>
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
