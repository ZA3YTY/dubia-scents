"use client";

import { Sparkles } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { cn } from "@/lib/utils";

export function FinderButton({ className = "", light = false, children = "اعثر على عطرك" }: { className?: string; light?: boolean; children?: React.ReactNode }) {
  const { setFinderOpen } = useStore();
  return <button onClick={() => setFinderOpen(true)} className={cn(light ? "btn-primary btn-gold" : "btn-outline", className)}><Sparkles size={17} />{children}</button>;
}
