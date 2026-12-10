import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://phanore.com";
  const routes = [
    "",
    "/demos/lux1",
    "/demos/pop",
    "/demos/minimal",
    "/demos/botanica",
    "/demos/atelier-3d",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/account",
    "/checkout",
    "/policies/privacy",
    "/policies/terms",
    "/policies/shipping-returns",
    "/products/radiant-silk-liquid-foundation",
    "/products/luminous-glow-setting-spray-primer",
    "/products/precision-waterproof-eyeliner-mascara",
    "/products/velvet-matte-hydrating-lip-gloss",
    "/products/phanore-velvet-glow-coffret",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/shop" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/shop" ? 0.9 : 0.7,
  }));
}
