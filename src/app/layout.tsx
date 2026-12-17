import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./studio.css";
import "./launch.css";
import { siteOrigin } from "@/lib/meta";
import { Nav, Footer } from "@/components/NexoTerminal";
const sans = localFont({
  src: "./space.woff2",
  variable: "--sans",
  weight: "300 700",
});
const mono = localFont({
  src: "./jet.woff2",
  variable: "--mono",
  weight: "100 800",
});
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: "Nexo Lab", template: "%s · Nexo Lab" },
  description: "Guías y herramientas en español para elegir componentes de PC.",
};
export const viewport: Viewport = { themeColor: "#0b0d10" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={sans.variable + " " + mono.variable}>
      <body>
        <Nav />
        <main id="contenido" className="wrap">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
