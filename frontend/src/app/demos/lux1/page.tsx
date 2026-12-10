"use client";

import { useEffect } from "react";
import { useDemo } from "@/context/DemoContext";
import HomeStorefront from "@/components/HomeStorefront";

export default function Lux1DemoPage() {
  const { setDemoId } = useDemo();

  useEffect(() => {
    setDemoId("lux1");
  }, [setDemoId]);

  return <HomeStorefront />;
}
