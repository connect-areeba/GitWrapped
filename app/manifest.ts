import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "GitWrapped — Your year in code",
    short_name: "GitWrapped",
    description: "Explore your public GitHub year in music and motion.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b0b0f",
    theme_color: "#0b0b0f",
    icons: [
      { src: "/gw192.png", type: "image/png", sizes: "192x192" },
      { src: "/gw512.png", type: "image/png", sizes: "512x512" },
      {
        src: "/maskable.png",
        type: "image/png",
        sizes: "512x512",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Play demo", url: "/?demo=1" },
      { name: "Compare", url: "/compare" },
    ],
  };
}
