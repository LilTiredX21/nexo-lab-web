import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700", "800"],
});

const sans = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nexo-lab-web.vercel.app"),
  title: "Nexo Lab — Presupuestos reales, glosario y auditor de PC 2026",
  description:
    "Presupuestos reales de PC Gamer (dic 2026) por país, glosario básico para entender SSD NVMe, +12V, VRAM, RAM y placas madre, traductor de modelos y auditor de cuello de botella.",
  openGraph: {
    type: "website",
    url: "https://nexo-lab-web.vercel.app/",
    siteName: "Nexo Lab",
    locale: "es_LA",
    title: "Nexo Lab — Presupuestos reales y guía básica de PC 2026",
    description:
      "3 niveles completos por país (CO/MX/AR/US), glosario desde cero (SSD, +12V, VRAM, VRM, EXPO) y auditor interactivo sin enlaces de afiliado.",
    images: [{ url: "/og-nexo-lab.png", width: 1200, height: 630, alt: "Nexo Lab Terminal — Hardware PC Gamer 2026" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nexo Lab — Presupuestos reales y guía básica de PC 2026",
    description: "Presupuestos dic 2026 por país, glosario para principiantes y auditor de cuello de botella.",
    images: ["/og-nexo-lab.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${mono.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
