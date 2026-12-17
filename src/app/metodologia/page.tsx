import { pageMeta } from "@/lib/meta";
import Link from "next/link";
export const metadata = pageMeta(
  "Metodología",
  "Fuentes, cálculos y límites de las recomendaciones de NEXO LAB.",
  "/metodologia",
);
export default function Page() {
  return (
    <article className="explain">
      <h1>Cómo hacemos las comparaciones</h1>
      <h2>Precios y disponibilidad</h2>
      <p>
        Cada oferta identifica la edición, moneda, tienda y fecha de consulta.
        Las fichas pueden cambiar. Comprueba envío, impuestos, garantía, stock y
        forma de pago. Los intervalos de la guía del 8 de diciembre de 2026 son
        estimaciones del equipo base. Los precios del episodio 04 se consultaron
        el 17 de diciembre. Los importes de lanzamiento en dólares son
        históricos.
      </p>
      <p>
        Una ficha directa se consultó en la web de la tienda. Una ficha indexada
        procede de una copia del buscador, que puede tener varios días. En los
        comparadores respetamos la fecha de la fuente. Ninguna de estas
        referencias garantiza stock al pagar.
      </p>
      <h2>Qué entra en tu presupuesto</h2>
      <p>
        Tu precio tiene prioridad sobre la ficha de la gráfica. Hasta completar
        siete precios mostramos un subtotal. Las referencias orientativas de
        otras piezas, fichas indexadas, precios de agregadores y artículos
        agotados no se suman automáticamente. El optimizador compara
        alternativas de la misma lista con cotización y evita opciones
        bloqueadas. Comprueba la compatibilidad final en los manuales.
      </p>
      <h2>De dónde salen los FPS</h2>
      <p>
        <b>Benchmark verificado.</b> Los cuatro resultados de referencia
        corresponden a las{" "}
        <a href="https://www.techspot.com/review/2996-amd-radeon-9060-xt/">
          pruebas publicadas por TechSpot
        </a>{" "}
        para RX 9060 XT de 16 GB y Ryzen 7 9800X3D a 1440p.
      </p>
      <p>
        <b>Rendimiento estimado.</b> Usamos el promedio de catálogo a 1440p y un
        factor de 1,32 para 1080p o 0,58 para 4K. Aplicamos un ajuste
        orientativo de 0,88 o 0,75 cuando falta memoria para el objetivo de 8,
        12 o 16 GB respectivamente. Las barras por juego se ajustan según el
        rendimiento relativo a la Radeon de referencia. Para un equipo completo
        limitamos la estimación al índice de CPU multiplicado por 2,06. Cada
        juego puede comportarse de otra manera.
      </p>
      <p>
        <b>Sin datos suficientes.</b> Omitimos estimaciones por juego con menos
        de 8 GB o menos de 12 GB en 4K. Son criterios editoriales. Una ficha
        ausente tampoco implica incompatibilidad.
      </p>
      <h2>Cómo elegimos</h2>
      <p>
        Comparamos FPS estimados por unidad de moneda. Una diferencia inferior
        al 3 % se considera empate técnico. El consumo indicado es la potencia
        de placa y no representa el consumo de todo el equipo.
      </p>
      <h2>Reportes</h2>
      <p>
        Guardamos la ficha, el país, el motivo, el precio comunicado y la fecha
        para revisar los avisos. No solicitamos nombre ni correo. Los reportes
        no cambian las ofertas automáticamente.
      </p>
      <h2>Tus datos</h2>
      <p>
        País, límite, precios y selección se guardan en este navegador.
        Compartir una configuración incluye las piezas y el país. Los precios
        personales se quedan en tu dispositivo.
      </p>
      <Link className="btn" href="/comparador#precios">
        Revisar o reportar un precio
      </Link>
    </article>
  );
}
