import type { Metadata } from "next";
export const siteOrigin = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://nexo-lab-web.vercel.app",
).origin;
export function pageMeta(
  title: string,
  description: string,
  url: string,
): Metadata {
  const images = [
    { url: "/og-nexo-lab.png", width: 1200, height: 630, alt: "Nexo Lab" },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Nexo Lab",
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
