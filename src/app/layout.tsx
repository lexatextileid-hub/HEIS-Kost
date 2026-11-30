import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HEIS Kost", template: "%s · HEIS Kost" },
  description: "Kelola kost: kamar, penghuni, tagihan, dan keuangan.",
  applicationName: "HEIS Kost",
};

export const viewport: Viewport = {
  themeColor: "#0C447C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
