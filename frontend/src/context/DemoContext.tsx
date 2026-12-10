"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, DEMO_STORAGE_KEY } from "@/lib/api";

export type DemoId = "lux1" | "pop1" | "kinetic1" | "heritage1" | "futuristic1";

export interface DemoMeta {
  id: DemoId;
  code: string;
  name: string;
  brand_title: string;
  tagline: string;
  style_theme: string;
  currency: string;
  palette: Record<string, string>;
  hero_badge: string;
  hero_headline: string;
  hero_subheadline: string;
  promo_codes: Record<string, number>;
}

export const DEMO_PROFILES: {
  id: DemoId;
  code: string;
  label: string;
  route: string;
  subtitle: string;
  badgeColor: string;
}[] = [
  {
    id: "lux1",
    code: "LUX1",
    label: "LUX1 · Classic",
    route: "/demos/lux1",
    subtitle: "Haute Beauté",
    badgeColor: "#3B050E",
  },
  {
    id: "pop1",
    code: "POP",
    label: "POP · Bold",
    route: "/demos/pop",
    subtitle: "Dopamine Pop",
    badgeColor: "#FF3B5C",
  },
  {
    id: "kinetic1",
    code: "MINIMAL",
    label: "MINIMAL · Kinetic",
    route: "/demos/minimal",
    subtitle: "Animation-Heavy",
    badgeColor: "#0D0D0D",
  },
  {
    id: "heritage1",
    code: "BOTANICA",
    label: "BOTANICA · All-Gen",
    route: "/demos/botanica",
    subtitle: "Timeless Clean",
    badgeColor: "#1E3A2F",
  },
  {
    id: "futuristic1",
    code: "ATELIER 3D",
    label: "ATELIER 3D · Future",
    route: "/demos/atelier-3d",
    subtitle: "Interactive 3D",
    badgeColor: "#0099B8",
  },
];

interface DemoContextValue {
  demoId: DemoId;
  setDemoId: (id: DemoId) => void;
  demoMeta: DemoMeta | null;
}

const DemoContext = createContext<DemoContextValue | undefined>(undefined);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [demoId, setDemoIdState] = useState<DemoId>("lux1");
  const [demoMeta, setDemoMeta] = useState<DemoMeta | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY) as DemoId | null;
      if (
        saved === "lux1" ||
        saved === "pop1" ||
        saved === "kinetic1" ||
        saved === "heritage1" ||
        saved === "futuristic1"
      ) {
        setDemoIdState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const setDemoId = useCallback((id: DemoId) => {
    setDemoIdState(id);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<DemoMeta>(`/api/v1/demos/${demoId}`, {}, null, demoId)
      .then((meta) => {
        if (active) setDemoMeta(meta);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [demoId]);

  return (
    <DemoContext.Provider value={{ demoId, setDemoId, demoMeta }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
