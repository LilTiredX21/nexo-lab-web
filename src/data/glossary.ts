export type GlossaryCategory = "SSD" | "PSU" | "GPU" | "CPU" | "RAM" | "BOARD" | "CASE";

export type GlossaryTerm = {
  id: string;
  category: GlossaryCategory;
  term: string;
  shortTag: string;
  level: "ESENCIAL" | "INTERMEDIO";
  simple: string;
  analogy: string;
  lookFor: string;
  avoid: string;
  relatedMode?: "builds" | "decode" | "check" | "compare";
};

export const GLOSSARY_CATEGORIES: { id: "ALL" | GlossaryCategory; label: string }[] = [
  { id: "ALL", label: "TODO" },
  { id: "SSD", label: "SSD" },
  { id: "PSU", label: "FUENTE" },
  { id: "GPU", label: "GRÁFICA" },
  { id: "CPU", label: "PROCESADOR" },
  { id: "RAM", label: "RAM" },
  { id: "BOARD", label: "PLACA MADRE" },
  { id: "CASE", label: "GABINETE" },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // ───────── SSD
  {
    id: "ssd-nvme-vs-sata",
    category: "SSD",
    term: "NVMe vs SATA",
    shortTag: "El idioma y autopista del SSD",
    level: "ESENCIAL",
    simple:
      "Ambos son discos sólidos rápidos (sin piezas mecánicas), pero SATA nació para discos viejos y topa cerca de 550 MB/s. NVMe va directo por el carril PCIe del procesador/placa y arranca desde ~2,000 hasta más de 7,000 MB/s.",
    analogy: "SATA es una calle de un carril; NVMe es una autopista directa al procesador sin semáforos.",
    lookFor: "Para tu PC principal en 2026 elige siempre SSD M.2 NVMe (ya cuesta casi igual que un SATA).",
    avoid: "Pagar precio de NVMe por un SSD M.2 SATA viejo (tienen la misma forma, revisa que diga NVMe).",
    relatedMode: "builds",
  },
  {
    id: "ssd-pcie-gen",
    category: "SSD",
    term: "PCIe 3.0 vs 4.0 vs 5.0 (en SSD)",
    shortTag: "Generación de velocidad del puerto M.2",
    level: "ESENCIAL",
    simple:
      "Indica el máximo de velocidad que soporta la ranura y el SSD: Gen 3 ronda hasta ~3,500 MB/s, Gen 4 hasta ~7,400 MB/s y Gen 5 supera 12,000 MB/s. Son retrocompatibles: un SSD Gen 4 funciona en placa Gen 3, solo baja al límite de la placa.",
    analogy: "Es como la velocidad máxima permitida en la carretera; el auto anda igual en una calle más lenta.",
    lookFor: "Un buen SSD NVMe PCIe 4.0 (o Gen 3 barato de marca confiable). En tiempos de carga de juegos la diferencia real es de 1 a 2 segundos.",
    avoid: "Pagar el doble por un SSD PCIe 5.0 solo para jugar: se calienta más y en juegos casi no notarás diferencia.",
    relatedMode: "builds",
  },
  {
    id: "ssd-m2-2280",
    category: "SSD",
    term: "Formato M.2 2280",
    shortTag: "Tamaño físico del SSD tipo barra",
    level: "ESENCIAL",
    simple:
      "No es una velocidad ni un protocolo, solo las medidas: 22 mm de ancho por 80 mm de largo. Se atornilla directo a la placa madre, sin cables de poder ni de datos.",
    analogy: "Es como la talla del zapato: te dice si cabe en la ranura de tu placa madre.",
    lookFor: "M.2 2280, que es el estándar compatible con prácticamente todas las placas de escritorio.",
    avoid: "Comprar formatos cortos (2230 o 2242 de consolas portátiles/laptops) que suelen costar más por GB.",
  },
  {
    id: "ssd-mbs",
    category: "SSD",
    term: "Lectura y escritura (MB/s)",
    shortTag: "Qué tan rápido abre y guarda archivos",
    level: "INTERMEDIO",
    simple:
      "Lectura es qué tan rápido tu PC abre Windows, programas o mapas de juegos. Escritura es qué tan rápido copia archivos gigantes o instala descargas. Los números gigantes de la caja miden archivos grandes seguidos (secuenciales).",
    analogy: "Lectura es sacar libros del estante; escritura es guardarlos.",
    lookFor: "Desde ~3,000–5,000 MB/s ya va sobrado para gaming y uso diario fluido.",
    avoid: "Elegir un SSD desconocido solo porque promete '7,500 MB/s' en la caja si se desploma al llenarse.",
  },
  {
    id: "ssd-tlc-qlc-dram",
    category: "SSD",
    term: "Memorias TLC vs QLC y caché HMB / DRAM",
    shortTag: "Durabilidad y estabilidad cuando se llena",
    level: "INTERMEDIO",
    simple:
      "TLC guarda 3 bits por celda y suele durar más y mantener mejor velocidad que QLC (4 bits). DRAM es una mini memoria rápida dentro del SSD para encontrar archivos; los modelos económicos modernos usan HMB (toman un poquito de tu RAM) con buen resultado.",
    analogy: "La DRAM/HMB es el índice de un libro: sin índice tardas más en encontrar cada página.",
    lookFor: "Para uso diario/gaming: TLC con HMB (como Teamgroup MP44L o similares) y deja al menos 15% del disco libre.",
    avoid: "Llenar un SSD barato al 98%: se vuelve notablemente más lento al actualizar juegos o Windows.",
  },

  // ───────── PSU / FUENTE
  {
    id: "psu-12v",
    category: "PSU",
    term: "Riel +12V real",
    shortTag: "La potencia que de verdad alimenta CPU y GPU",
    level: "ESENCIAL",
    simple:
      "En una PC gamer moderna, casi todo el consumo pesado (procesador y tarjeta gráfica) sale de la línea de +12 voltios, no de +3.3V ni +5V. Una fuente honesta de '650W' entrega cerca de 630W–650W en el riel +12V (se calcula multiplicando 12 × los amperios 'A' de la etiqueta).",
    analogy: "Si una botella dice 1 litro pero trae medio litro de espuma, solo te sirve el líquido real. +12V es la potencia real.",
    lookFor: "Mira la tabla pegada en el costado de la fuente: el número debajo de '+12V' debe acercarse al total prometido en la caja.",
    avoid: "Fuentes '750W' baratas cuya etiqueta dice solo 450W o 540W en +12V: te están vendiendo una fuente más pequeña disfrazada.",
    relatedMode: "check",
  },
  {
    id: "psu-certificacion",
    category: "PSU",
    term: "80 Plus vs Cybenetics",
    shortTag: "Eficiencia eléctrica (NO garantiza calidad sola)",
    level: "ESENCIAL",
    simple:
      "80 Plus (White, Bronze, Gold, Platinum) mide qué porcentaje de energía de la pared aprovecha la fuente sin desperdiciarla en calor, pero NO evalúa a fondo protecciones ni componentes internos. Cybenetics hace pruebas mucho más estrictas de eficiencia, temperatura y ruido.",
    analogy: "Que un auto gaste poca gasolina (80 Plus) no te garantiza que tenga buenos frenos (protecciones).",
    lookFor: "Combinar certificación (Bronze/Gold o Cybenetics) con un modelo de buena reputación técnica probada.",
    avoid: "Comprar la fuente más barata solo porque trae un sticker '80 Plus White' o 'Gamer RGB'.",
    relatedMode: "builds",
  },
  {
    id: "psu-atx31",
    category: "PSU",
    term: "ATX 3.0 / 3.1 y cable 12V-2x6",
    shortTag: "Estándar moderno listo para gráficas nuevas",
    level: "INTERMEDIO",
    simple:
      "Las gráficas modernas tienen picos breves de consumo muy altos (milisegundos). Las fuentes ATX 3.0 y 3.1 están diseñadas para aguantar esos picos sin apagarse, y ATX 3.1 actualiza el conector a 12V-2x6 con pines más seguros contra malas conexiones.",
    analogy: "Es un puente reforzado para resistir ráfagas fuertes sin temblar.",
    lookFor: "Si compras fuente nueva de 650W–850W para gama media o alta, prioriza ATX 3.1 si cuesta similar.",
    avoid: "Dejar el conector de video a medio meter o doblado bruscamente contra el vidrio del gabinete.",
  },
  {
    id: "psu-dcdc",
    category: "PSU",
    term: "Topología DC-to-DC vs regulación grupal",
    shortTag: "Estabilidad de voltajes bajo carga",
    level: "INTERMEDIO",
    simple:
      "DC-to-DC genera los voltajes menores (+3.3V y +5V) de forma independiente desde el +12V, manteniendo voltajes estables aunque la GPU pase de reposo a 100% de golpe. La regulación grupal (vieja) desestabiliza las líneas en PCs modernos.",
    analogy: "DC-to-DC es tener llaves de agua independientes; regulación grupal es que al abrir la ducha se quede sin agua la cocina.",
    lookFor: "En fuentes económicas de entrada (ej. Bronze confiables), verifica en especificaciones que incluya DC-to-DC.",
    avoid: "Fuentes de diseño antiguo con regulación grupal junto a tarjetas gráficas dedicadas modernas.",
  },
  {
    id: "psu-modular",
    category: "PSU",
    term: "Modular / Semi-modular y protecciones",
    shortTag: "Comodidad de cables y seguridad eléctrica",
    level: "ESENCIAL",
    simple:
      "Full modular permite desconectar todos los cables que no uses; semi-modular deja fijos solo los básicos (placa y CPU); no modular trae todos pegados. No cambia los FPS, pero facilita ordenar y ventilar. Las protecciones (OVP, OCP, OPP, SCP) apagan la fuente antes de quemar tu PC.",
    analogy: "Las protecciones son los tacos/breakers de tu casa: prefieres que se apague a que se dañen los electrodomésticos.",
    lookFor: "Fuente nueva con garantía y protecciones completas (OVP, UVP, OCP, OPP, SCP, OTP).",
    avoid: "Ahorrar comprando una fuente usada sin origen claro o genérica de gabinete: si falla puede dañar placa y gráfica.",
  },

  // ───────── GPU / GRÁFICA
  {
    id: "gpu-vram",
    category: "GPU",
    term: "VRAM (8 GB vs 12 GB vs 16 GB)",
    shortTag: "La memoria exclusiva de tu tarjeta gráfica",
    level: "ESENCIAL",
    simple:
      "Es donde la gráfica guarda las texturas, sombras y mapas que estás viendo en el juego (es aparte de la RAM normal del PC). Si un juego pide más VRAM de la que tienes, aparecen tirones bruscos, texturas borrosas que tardan en cargar o cierres inesperados.",
    analogy: "Es el tamaño del escritorio donde dibuja la gráfica: si no caben las hojas, tiene que ir y volver al archivo lento.",
    lookFor: "8 GB solo para 1080p económico/competitivo (o GPU usada). Si compras nueva gama media/alta en 2026, apunta a 12 GB o 16 GB.",
    avoid: "Pagar una gráfica costosa de gama media nueva que venga recortada a solo 8 GB de VRAM.",
    relatedMode: "check",
  },
  {
    id: "gpu-bus",
    category: "GPU",
    term: "Bus de memoria (128 / 192 / 256-bit)",
    shortTag: "Ancho de banda interno de la gráfica",
    level: "INTERMEDIO",
    simple:
      "Define cuántos datos puede mover la GPU a su propia VRAM al mismo tiempo. No se evalúa solo: una gráfica con memoria más rápida (GDDR7) o caché L2 grande puede compensar un bus más angosto, pero al subir a 1440p o 4K el ancho de banda pesa mucho más.",
    analogy: "Es cuántos carriles conectan el escritorio (GPU) con su estante rápido (VRAM).",
    lookFor: "Siempre compara pruebas reales de FPS en la resolución que juegas, no solo el número de bits.",
    avoid: "Asumir que una tarjeta vieja de 256-bit le gana automáticamente a una nueva de 192-bit sin ver benchmarks.",
    relatedMode: "compare",
  },
  {
    id: "gpu-pcie-lanes",
    category: "GPU",
    term: "Líneas PCIe (x8 vs x16)",
    shortTag: "Cuántos carriles usa la gráfica en la placa",
    level: "INTERMEDIO",
    simple:
      "La ranura grande de la placa tiene 16 carriles (x16), pero algunas gráficas económicas solo usan 8 (x8). Si pones una GPU x8 de 8 GB en una placa/CPU PCIe 3.0 (como un Ryzen 5 5500) y se llena la VRAM, puedes perder rendimiento extra frente a PCIe 4.0.",
    analogy: "Es usar solo media puerta para pasar cajas grandes cuando ya está lleno el cuarto.",
    lookFor: "Si eliges una GPU x8 nueva (como RTX 5050/5060), conviene un CPU con PCIe 4.0 (ej. Ryzen 5 5600 o i5-14400F).",
    avoid: "Mezclar una GPU recortada a x8 y 8 GB VRAM con un CPU/placa vieja PCIe 3.0 pagando precio de nuevo.",
    relatedMode: "builds",
  },
  {
    id: "gpu-tbp",
    category: "GPU",
    term: "TBP / Consumo real (Watts)",
    shortTag: "Cuánta energía consume y calor bota la GPU",
    level: "ESENCIAL",
    simple:
      "Total Board Power es el consumo eléctrico máximo típico de toda la tarjeta gráfica jugando al 100%. Te sirve para calcular de cuántos watts reales necesitas la fuente de poder y qué tan ventilado debe ser tu gabinete.",
    analogy: "A más watts consumidos, más calor tiene que sacar el gabinete.",
    lookFor: "Usa nuestro Auditor para ver el consumo estimado y la fuente mínima recomendada con margen seguro.",
    avoid: "Dejar la fuente trabajando al 95% de su capacidad todo el día: genera ruido, calor y menor vida útil.",
    relatedMode: "check",
  },
  {
    id: "gpu-upscaling",
    category: "GPU",
    term: "DLSS / FSR / XeSS y Ray Tracing",
    shortTag: "Reescalado inteligente e iluminación realista",
    level: "ESENCIAL",
    simple:
      "Ray Tracing simula reflejos y sombras físicos súper realistas, pero consume muchísimos FPS. DLSS (NVIDIA), FSR (AMD) y XeSS (Intel) dibujan el juego a menor resolución y lo reconstruyen para recuperar FPS casi sin perder nitidez.",
    analogy: "El reescalado es como ampliar una foto con un restaurador experto para trabajar más rápido.",
    lookFor: "Compara primero rendimiento nativo (sin trucos) y revisa qué versión de reescalado trae tu GPU.",
    avoid: "Confundir 'FPS con Frame Generation' con fluidez nativa real si el juego base va por debajo de 45–50 FPS.",
    relatedMode: "compare",
  },

  // ───────── CPU / PROCESADOR
  {
    id: "cpu-cores-threads",
    category: "CPU",
    term: "Núcleos e hilos (Cores / Threads)",
    shortTag: "Cuántos trabajadores tiene el procesador",
    level: "ESENCIAL",
    simple:
      "Cada núcleo es una unidad que ejecuta tareas; los hilos permiten que un núcleo organice dos filas de trabajo a la vez. Para juegos hoy, 6 núcleos / 12 hilos es el piso cómodo; 8 a 14 núcleos ayudan si además editas video, haces stream o abres mil pestañas.",
    analogy: "Núcleos son cocineros en la cocina; más velocidad por núcleo es qué tan rápido pica cada uno.",
    lookFor: "6 núcleos modernos vencen fácil a 8 o 10 núcleos viejos en videojuegos.",
    avoid: "Comprar un CPU de oficina viejo solo porque dice '8 núcleos' o 'i7 / Xeon' barato.",
    relatedMode: "decode",
  },
  {
    id: "cpu-ghz",
    category: "CPU",
    term: "Frecuencia (GHz)",
    shortTag: "Ritmo de ciclos por segundo",
    level: "INTERMEDIO",
    simple:
      "Indica cuántas operaciones por segundo marca el reloj del CPU. Sin embargo, solo sirve para comparar procesadores de la misma generación y marca, porque una arquitectura nueva hace más trabajo útil en cada ciclo (IPC).",
    analogy: "Dos ciclistas pueden pedalear al mismo ritmo (GHz), pero el que va en mejor cambio avanza mucho más.",
    lookFor: "Pruebas de rendimiento reales en juegos 1080p y generación reciente, no solo GHz.",
    avoid: "Creer que un CPU antiguo de 4.8 GHz rinde igual que un Ryzen 5 o Core i5 actual de 4.7 GHz.",
  },
  {
    id: "cpu-cache",
    category: "CPU",
    term: "Caché L3 y 3D V-Cache (X3D)",
    shortTag: "Memoria ultrarrápida pegada al procesador",
    level: "INTERMEDIO",
    simple:
      "Es una memoria diminuta pero muchísimo más rápida que la RAM, donde el CPU guarda datos que el juego repite cada milisegundo. Los AMD terminados en 'X3D' apilan una caché L3 enorme, disparando los FPS en juegos competitivos y mundos abiertos.",
    analogy: "Es tener las herramientas en el bolsillo en lugar de caminar hasta la bodega (RAM).",
    lookFor: "En presupuestos equilibrados prioriza mejor gráfica antes que pagar sobreprecio por un CPU X3D.",
    avoid: "Gastar $450+ en un X3D para emparejarlo con una tarjeta gráfica básica de entrada.",
    relatedMode: "compare",
  },
  {
    id: "cpu-socket",
    category: "CPU",
    term: "Socket (AM4 / AM5 / LGA 1700)",
    shortTag: "El encaje físico donde va el procesador",
    level: "ESENCIAL",
    simple:
      "Cada familia de procesador solo encaja en su socket exacto: Ryzen 5000 usa AM4 (DDR4), Ryzen 7000/9000 usa AM5 (solo DDR5) e Intel Gen 12/13/14 usa LGA 1700 (hay placas DDR4 y DDR5). No se pueden mezclar.",
    analogy: "Es como un enchufe: si la clavija no coincide con la toma, no entra y puedes doblar pines.",
    lookFor: "Verifica siempre que CPU, placa madre y tipo de RAM (DDR4 o DDR5) coincidan antes de pagar.",
    avoid: "Comprar memoria DDR4 para una placa AM5 o para una placa B760 versión DDR5.",
    relatedMode: "builds",
  },
  {
    id: "cpu-bottleneck",
    category: "CPU",
    term: "Cuello de botella",
    shortTag: "La pieza más lenta que frena a las demás",
    level: "ESENCIAL",
    simple:
      "Siempre existe un límite en cualquier PC (si no, tendrías FPS infinitos). Lo ideal jugando es que la tarjeta gráfica trabaje cerca del 95–100%. Hay un problema real cuando pagas una GPU potente pero tu CPU viejo o poca RAM la dejan dormida al 50–60%.",
    analogy: "Es ponerle motor de Fórmula 1 a un carro con llantas de bicicleta.",
    lookFor: "Destina aproximadamente 40–50% de tu presupuesto total a la tarjeta gráfica y revisa el combo en el Auditor.",
    avoid: "Obsesionarte por un 5% de diferencia en calculadoras falsas de internet; busca equilibrio real por dólar.",
    relatedMode: "check",
  },

  // ───────── RAM
  {
    id: "ram-ddr4-vs-ddr5",
    category: "RAM",
    term: "DDR4 vs DDR5",
    shortTag: "Generación de memoria RAM (no son intercambiables)",
    level: "ESENCIAL",
    simple:
      "DDR5 es más nueva y rápida, pero no cabe físicamente en placas DDR4. Cuando DDR5 sube demasiado de precio (como a fin de 2026), armar una base con 32 GB DDR4 puede ahorrarte cientos de dólares para subir a una gráfica mucho mejor — y eso da más FPS reales.",
    analogy: "Prefieres un poco menos de velocidad en la RAM si a cambio das un salto grande en tarjeta gráfica.",
    lookFor: "Compara el costo total de CPU + Placa + RAM juntas antes de decidir entre DDR4 y DDR5.",
    avoid: "Quemar casi medio presupuesto en un kit DDR5 caro y quedarte con una gráfica de solo 8 GB.",
    relatedMode: "builds",
  },
  {
    id: "ram-mts",
    category: "RAM",
    term: "MT/s (velocidad efectiva de RAM)",
    shortTag: "Transferencias por segundo (muchos dicen 'MHz')",
    level: "INTERMEDIO",
    simple:
      "MT/s significa megatransferencias por segundo. Es la forma técnica correcta de medir la RAM DDR ('3200 MT/s' en DDR4 o '6000 MT/s' en DDR5), porque mueve datos dos veces por ciclo de reloj.",
    analogy: "Es cuántas entregas por minuto hace una banda transportadora.",
    lookFor: "Punto dulce seguro: 3200–3600 MT/s en DDR4 y 6000 MT/s en DDR5 (AM5).",
    avoid: "Pagar fortunas por kits DDR5 de 7600–8000 MT/s que muchas placas no estabilizan fácil.",
  },
  {
    id: "ram-cl",
    category: "RAM",
    term: "Latencia CL (CL16, CL30, CL36/38)",
    shortTag: "Tiempo de respuesta al pedir un dato",
    level: "INTERMEDIO",
    simple:
      "CAS Latency indica cuántos ciclos tarda la memoria en responder a una solicitud (menor número = respuesta más rápida a igual MT/s). Aun así, en DDR5-6000 la diferencia jugando entre CL30 y CL36/CL38 suele ser apenas del 2% al 5%.",
    analogy: "MT/s es qué tan rápido corre el camión; CL es cuánto tarda en arrancar cuando le avisas.",
    lookFor: "CL16 en DDR4-3200. En DDR5-6000 elige CL30 si vale similar; si CL36/CL38 es mucho más barato, cómpralo tranquilo.",
    avoid: "Pagar $100+ extra solo por bajar de CL36 a CL30 con el mismo presupuesto de gráfica.",
  },
  {
    id: "ram-dual-expo",
    category: "RAM",
    term: "Dual Channel y perfil EXPO / XMP",
    shortTag: "Dos módulos en pareja + activar velocidad real",
    level: "ESENCIAL",
    simple:
      "Instalar dos módulos iguales (ej. 2×8 GB o 2×16 GB) en las ranuras correctas (normalmente A2 y B2) duplica el canal de datos (Dual Channel). Además, toda RAM nueva arranca lenta de fábrica hasta que activas XMP (Intel) o EXPO (AMD) en la BIOS el Día 1.",
    analogy: "Dual Channel es beber con dos pitillos en vez de uno; EXPO/XMP es quitar el tope de velocidad de fábrica.",
    lookFor: "Siempre compra kit de 2 módulos cuando puedas y activa EXPO/XMP apenas instales Windows.",
    avoid: "Poner 1 solo stick (1×16 GB) si buscas buenos mínimos FPS, o pagar RAM 6000 MT/s y dejarla corriendo a 4800.",
  },

  // ───────── BOARD / PLACA MADRE
  {
    id: "board-vrm",
    category: "BOARD",
    term: "VRM y fases con disipador",
    shortTag: "El regulador de energía que alimenta tu CPU",
    level: "ESENCIAL",
    simple:
      "Los VRM son los pequeños componentes alrededor del procesador que bajan los 12V de la fuente al ~1.2V exacto que usa el CPU. Si no tienen bloques metálicos (disipadores) encima y montas un CPU exigente, se recalientan y la placa baja la velocidad del procesador para protegerse.",
    analogy: "Son los transformadores del barrio: si se sobrecalientan, bajan la luz para no quemarse.",
    lookFor: "Placas que muestren claramente disipadores metálicos (heatsinks) a la izquierda y arriba del socket del CPU.",
    avoid: "Ahorrar $25 en una placa pelada sin disipadores si planeas montar un Ryzen 7 / Core i7 o actualizar a futuro.",
  },
  {
    id: "board-chipset",
    category: "BOARD",
    term: "Chipset (A620 / B550 / B650 / B760 / B850)",
    shortTag: "La gama de funciones y conectividad de la placa",
    level: "ESENCIAL",
    simple:
      "La letra marca la familia: serie 'A' / 'H' es básica (menos puertos y VRM sencillos), serie 'B' (B550, B650, B760, B850) es el punto dulce calidad-precio para gaming, y serie 'X' / 'Z' es gama alta para overclock o muchos discos/tarjetas extra.",
    analogy: "Es la versión del chasis: la serie B trae todo lo importante sin cobrarte lujos que no usas.",
    lookFor: "En el 90% de PCs gamer conviene una buena placa serie 'B' (más barata, mismos FPS que una 'X'/'Z').",
    avoid: "Comprar una placa de $350 'Gaming Extreme' esperando más FPS: la placa no genera FPS extra si los VRM cumplen.",
    relatedMode: "builds",
  },
  {
    id: "board-formfactor",
    category: "BOARD",
    term: "Formato (ATX / Micro-ATX / Mini-ITX)",
    shortTag: "Tamaño de la placa madre",
    level: "INTERMEDIO",
    simple:
      "ATX es el tamaño grande estándar (más ranuras de expansión), Micro-ATX es un poco más corta (casi siempre la mejor relación precio-calidad) y Mini-ITX es ultracompacta (más costosa). Una placa Micro-ATX cabe en gabinetes Micro-ATX y ATX.",
    analogy: "Es el tamaño de la mesa donde vas a atornillar todo dentro del gabinete.",
    lookFor: "Micro-ATX con al menos 2 ranuras M.2 para poder añadir un segundo SSD a futuro.",
    avoid: "Comprar una placa ATX grande para un gabinete pequeño solo Micro-ATX.",
  },

  // ───────── CASE / GABINETE
  {
    id: "case-airflow",
    category: "CASE",
    term: "Frontal de malla (Airflow) vs vidrio cerrado",
    shortTag: "Por dónde entra el aire fresco al PC",
    level: "ESENCIAL",
    simple:
      "Los componentes potentes generan calor constante. Un gabinete con frente perforado en malla (mesh) y 2–3 ventiladores metiendo aire mantiene CPU y GPU hasta 8–15 °C más frescos y silenciosos que un gabinete bonito con vidrio pegado frente a los ventiladores.",
    analogy: "Correr con una bufanda tapándote la boca (vidrio cerrado) vs respirar aire libre (malla).",
    lookFor: "Frente mesh (malla), filtros antipolvo y al menos 2 ventiladores frontales + 1 trasero incluidos.",
    avoid: "Guiarte solo por luces RGB en gabinetes herméticos donde los ventiladores giran pegados al vidrio.",
  },
  {
    id: "case-clearance",
    category: "CASE",
    term: "Largo máximo de GPU y altura de disipador",
    shortTag: "Revisión de medidas antes de comprar",
    level: "INTERMEDIO",
    simple:
      "Las tarjetas gráficas modernas de 3 ventiladores miden entre 300 y 350 mm de largo, y los disipadores de torre por aire entre 150 y 165 mm de alto. Siempre revisa esas dos cifras en milímetros en la ficha técnica del gabinete.",
    analogy: "Medir el marco de la puerta antes de comprar la nevera.",
    lookFor: "Gabinete que admita al menos 330 mm de largo de GPU y 160 mm de altura de cooler para ir tranquilo.",
    avoid: "Asumir que 'cualquier gráfica entra en cualquier torre gamer' — muchas de 3 fans chocan con el frente.",
  },
];
