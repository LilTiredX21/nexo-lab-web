export type ChannelVideo = {
  id: string;
  tag: string;
  title: string;
  summary: string;
  url: string;
  ctaLabel: string;
  targetMode: "builds" | "learn" | "check";
  learnCategory?: "PSU" | "SSD" | "GPU";
};

export const CHANNEL_VIDEOS: ChannelVideo[] = [
  {
    id: "lcCBeWCqcSc",
    tag: "LARGO #03 // DIC 2026",
    title: "Armar PC Gamer Hoy: 3 Presupuestos Reales",
    summary: "Tres niveles completos (desde ~$830 LATAM hasta 1440p) con el atajo DDR4 + 16 GB VRAM y referencias por mercado.",
    url: "https://youtu.be/lcCBeWCqcSc",
    ctaLabel: "[ VER LISTAS ]",
    targetMode: "builds",
  },
  {
    id: "Qwb4-vilAak",
    tag: "LARGO #02 // ERRORES",
    title: "3 Piezas Baratas que Frenan tu PC en 2026",
    summary: "Por qué recortar en riel +12V de la fuente, RAM en un solo módulo o placa sin VRM arruina el rendimiento.",
    url: "https://youtu.be/Qwb4-vilAak",
    ctaLabel: "[ LEER GUÍA FUENTE ]",
    targetMode: "learn",
    learnCategory: "PSU",
  },
  {
    id: "Ft9rRWpUpqI",
    tag: "LARGO #01 // POPULAR",
    title: "Cómo Combinar Procesador y Gráfica en 2026",
    summary: "Cómo equilibrar CPU y GPU según tu resolución para evitar cuellos de botella reales en videojuegos.",
    url: "https://youtu.be/Ft9rRWpUpqI",
    ctaLabel: "[ ABRIR AUDITOR ]",
    targetMode: "check",
  },
];
