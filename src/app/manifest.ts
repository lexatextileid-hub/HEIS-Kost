import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HEIS Kost",
    short_name: "HEIS Kost",
    description: "Kelola kost: kamar, penghuni, tagihan, dan keuangan.",
    start_url: "/unit",
    display: "standalone",
    background_color: "#F7F8FA",
    theme_color: "#0C447C",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
